import {aws_route53} from "aws-cdk-lib";
import {NetworkStackProps} from "./network-stack-props";

export interface LoadBalancerStackProps extends NetworkStackProps {
  zone: aws_route53.IPublicHostedZone,
  newZone: aws_route53.IPublicHostedZone,
  domainName: string
}
