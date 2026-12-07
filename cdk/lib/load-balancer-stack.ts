import {
  aws_certificatemanager as acm,
  aws_ec2,
  aws_elasticloadbalancingv2,
  aws_route53,
  aws_route53_targets,
  aws_s3,
  Duration,
  Stack
} from "aws-cdk-lib";
import {Construct} from "constructs";
import {
  ApplicationListener,
  ApplicationLoadBalancer,
  ApplicationProtocol,
  SslPolicy
} from "aws-cdk-lib/aws-elasticloadbalancingv2";
import {BucketEncryption} from "aws-cdk-lib/aws-s3";
import {LoadBalancerStackProps} from "./load-balancer-stack-props";

export class LoadBalancerStack extends Stack {
  readonly loadBalancer: ApplicationLoadBalancer
  readonly listener: ApplicationListener
  constructor(scope: Construct, id: string, props: LoadBalancerStackProps) {
    super(scope, id, props);

    const secGroup = new aws_ec2.SecurityGroup(this, 'loadBalancerSecurityGroup', {
      vpc: props.vpc,
    })

    secGroup.addIngressRule(aws_ec2.Peer.anyIpv4(), aws_ec2.Port.tcp(443), "HTTPS from anywhere")

    this.loadBalancer = new ApplicationLoadBalancer(this, 'LoadBalancer', {
      vpc: props.vpc,
      internetFacing: true,
      vpcSubnets: {
        subnets: props.vpc.publicSubnets
      },
      securityGroup: secGroup
    })

    this.loadBalancer.addRedirect({
      sourceProtocol: ApplicationProtocol.HTTP,
      targetProtocol: ApplicationProtocol.HTTPS
    })

    const logBucket = new aws_s3.Bucket(this, 'logBucket', {
      bucketName: `restricteddata-${props.environment}-loadbalancer-logs`,
      blockPublicAccess: aws_s3.BlockPublicAccess.BLOCK_ALL,
      encryption: BucketEncryption.S3_MANAGED,
      versioned: true,
      lifecycleRules: [
        {
          enabled: true,
          expiration: Duration.days(30),
          noncurrentVersionExpiration: Duration.days(30),
          abortIncompleteMultipartUploadAfter: Duration.days(30)
        },
        {
          enabled: true,
          expiredObjectDeleteMarker: true
        }
      ]
    })

    const certificate = new acm.Certificate(this, 'Certificate', {
      domainName: props.zone.zoneName,
      validation: acm.CertificateValidation.fromDns(props.zone)
    })

    const newCertificate = new acm.Certificate(this, 'NewCertificate', {
      domainName: props.newZone.zoneName,
      validation: acm.CertificateValidation.fromDns(props.newZone)
    })


    this.listener = this.loadBalancer.addListener('Listener', {
      port: 443,
      open: true,
      certificates: [certificate, newCertificate],
      sslPolicy: SslPolicy.TLS13_12_PQ
    })

    this.listener.addAction("Redirect", {
      action: aws_elasticloadbalancingv2.ListenerAction.redirect({
        host: props.domainName,
        permanent: true
      }),
      conditions: [
        aws_elasticloadbalancingv2.ListenerCondition.hostHeaders([props.domainName]),
      ],
      priority: 10
    })

    new aws_route53.ARecord(this, 'subDomainRecord', {
      zone: props.zone,
      target: aws_route53.RecordTarget.fromAlias(new aws_route53_targets.LoadBalancerTarget(this.loadBalancer))
    })

    new aws_route53.ARecord(this, 'newSubDomainRecord', {
      zone: props.newZone,
      target: aws_route53.RecordTarget.fromAlias(new aws_route53_targets.LoadBalancerTarget(this.loadBalancer))
    })
  }
}
