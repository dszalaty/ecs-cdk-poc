import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import { ApplicationLoadBalancedFargateService } from "aws-cdk-lib/aws-ecs-patterns";
import * as logs from 'aws-cdk-lib/aws-logs';
import { Props } from './Properties';

// export interface AppProps extends Props {
//   readonly createDefaultTopic: boolean;
//   readonly contentDeliveryConfig?: ContentDeliveryConfiguration;
//   readonly openSearchConfig?: OpenSearchConfiguration;
//   readonly openSearchObservabilityConfig?: OpenSearchObservabilityConfiguration;
// }

export class AppStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: Props) {
    super(scope, id, props);

    // networking
    const vpc = new ec2.Vpc(this, 'ecs-poc-vpc', {
      vpcName: `${props.prefix}-ecs-poc`,
      maxAzs: 2,
      ipProtocol: ec2.IpProtocol.IPV4_ONLY,
      ipAddresses: ec2.IpAddresses.cidr('10.0.0.0/16'),
      natGateways: 1,
      subnetConfiguration: [
        {
          name: 'ingress',
          cidrMask: 24,
          subnetType: ec2.SubnetType.PUBLIC,
        },
        {
          name: 'application',
          cidrMask: 24,
          subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS,
        }
      ]
    });

    // compute (cluster)
    const cluster = new ecs.Cluster(this, 'ecs-poc-cluster', {
      vpc,
      clusterName: `${props.prefix}-ecs-poc`,
      containerInsightsV2: ecs.ContainerInsights.ENABLED,
    })

    const service = new ApplicationLoadBalancedFargateService(this, 'ecs-poc-service', {
      cluster,
      serviceName: `${props.prefix}-ecs-poc`,
      // loadBalancer or loadBalancerName
      taskImageOptions: {
        image: ecs.ContainerImage.fromRegistry("public.ecr.aws/ecs-sample-image/amazon-ecs-sample:latest"),
      },
      cpu: 1024,
      memoryLimitMiB: 2048,
      desiredCount: 3,
    })

    new cdk.CfnOutput(this, 'ServiceURL', {
      value: `http://${service.loadBalancer.loadBalancerDnsName}`,
    });

    service.targetGroup.configureHealthCheck({
      path: '/health',
      interval: cdk.Duration.seconds(30),
      timeout: cdk.Duration.seconds(5),
      healthyThresholdCount: 2,
      unhealthyThresholdCount: 3,
    })

    // autoscaling
    const scaling = service.service.autoScaleTaskCount({
      minCapacity: 2,
      maxCapacity: 5
    })

    scaling.scaleOnCpuUtilization('CpuScaling', {
      targetUtilizationPercent: 70,
      scaleInCooldown: cdk.Duration.seconds(300),
      scaleOutCooldown: cdk.Duration.seconds(60),
    })

    // observability
    const logGroup = new logs.LogGroup(this, 'ecs-poc-log-group', {
      logGroupName: `${props.prefix}-ecs-poc`,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    })
  }
}
