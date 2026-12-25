import {
  CopyButton as RubricCopyButton,
  type CopyButtonProps as RubricCopyButtonProps,
} from '@/components/rubric/docs/copy-button';

export type CopyButtonProps = RubricCopyButtonProps;

export function CopyButton({ variant = 'outline', ...props }: CopyButtonProps) {
  return <RubricCopyButton variant={variant} {...props} />;
}
