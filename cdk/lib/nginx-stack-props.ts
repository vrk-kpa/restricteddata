import {EcsStackProps} from "./ecs-stack-props";
import {aws_elasticloadbalancingv2} from "aws-cdk-lib";

export interface NginxStackProps extends EcsStackProps {
  allowRobots: string,
  listener: aws_elasticloadbalancingv2.ApplicationListener;
  loadBalancer: aws_elasticloadbalancingv2.IApplicationLoadBalancer,
  domainName: string,
  secondaryDomainName: string,
  fqdn: string,
  secondaryFqdn: string,
  authSourceAddressesParameterName: string
}
