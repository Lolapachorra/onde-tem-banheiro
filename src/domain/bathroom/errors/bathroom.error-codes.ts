import { ErrorCode } from '../../shared/errors/error-code';

const code = (name: string) => ErrorCode.create('bathroom', name);

export const BathroomErrorCode = {
  NOT_FOUND: code('not_found'),
} as const;
