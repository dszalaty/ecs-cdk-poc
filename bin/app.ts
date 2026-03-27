#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib/core';
import { AppStack } from '../lib/AppStack';

const owner = 'dszalaty';

const app = new cdk.App({
  defaultStackSynthesizer: new cdk.DefaultStackSynthesizer({
    qualifier: 'ecspoc',
    fileAssetsBucketName: `${owner}-cdk-\${Qualifier}-assets-\${AWS::AccountId}-\${AWS::Region}`,
    imageAssetsRepositoryName: `${owner}-cdk-\${Qualifier}-container-assets-\${AWS::AccountId}-\${AWS::Region}`,
    deployRoleArn: `arn:\${AWS::Partition}:iam::\${AWS::AccountId}:role/${owner}-cdk-deploy-role-\${AWS::AccountId}-\${AWS::Region}`,
    fileAssetPublishingRoleArn: `arn:\${AWS::Partition}:iam::\${AWS::AccountId}:role/${owner}-cdk-file-publishing-role-\${AWS::AccountId}-\${AWS::Region}`,
    imageAssetPublishingRoleArn: `arn:\${AWS::Partition}:iam::\${AWS::AccountId}:role/${owner}-cdk-image-publishing-role-\${AWS::AccountId}-\${AWS::Region}`,
    cloudFormationExecutionRole: `arn:\${AWS::Partition}:iam::\${AWS::AccountId}:role/${owner}-cdk-cfn-exec-role-\${AWS::AccountId}-\${AWS::Region}`,
    lookupRoleArn: `arn:\${AWS::Partition}:iam::\${AWS::AccountId}:role/${owner}-cdk-lookup-role-\${AWS::AccountId}-\${AWS::Region}`,
    bootstrapStackVersionSsmParameter: `/${owner}/cdk-bootstrap/\${Qualifier}/version`,
  })
});

const stack = new AppStack(app, `${owner}-AppStack`, {
  /* If you don't specify 'env', this stack will be environment-agnostic.
   * Account/Region-dependent features and context lookups will not work,
   * but a single synthesized template can be deployed anywhere. */
  env: { account: '890769921003', region: 'eu-central-1'},
  prefix: owner,

  /* Uncomment the next line to specialize this stack for the AWS Account
   * and Region that are implied by the current CLI configuration. */
  // env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION },

  /* Uncomment the next line if you know exactly what Account and Region you
   * want to deploy the stack to. */
  // env: { account: '123456789012', region: 'us-east-1' },

  /* For more information, see https://docs.aws.amazon.com/cdk/latest/guide/environments.html */
});

cdk.Tags.of(app).add('owner', owner);