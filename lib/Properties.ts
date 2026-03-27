import { StackProps } from 'aws-cdk-lib';

export interface Props extends StackProps {
  readonly prefix: string;
}
