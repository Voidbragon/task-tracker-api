import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../../application/common/error-code.js';

export interface ErrorDefinition {
  readonly status: HttpStatus;
  readonly description: string;
}

export const errorCatalog: Readonly<Record<ErrorCode, ErrorDefinition>> = {
  [ErrorCode.BadRequest]: {
    status: HttpStatus.BAD_REQUEST,
    description: 'The request is malformed',
  },
  [ErrorCode.ValidationFailed]: {
    status: HttpStatus.BAD_REQUEST,
    description: 'A body, query or path field is invalid; `details` lists every rejected field',
  },
  [ErrorCode.Unauthenticated]: {
    status: HttpStatus.UNAUTHORIZED,
    description: 'The access token is missing, malformed or expired',
  },
  [ErrorCode.Forbidden]: {
    status: HttpStatus.FORBIDDEN,
    description: 'The current user is not allowed to do this in the project',
  },
  [ErrorCode.RouteNotFound]: {
    status: HttpStatus.NOT_FOUND,
    description: 'No endpoint matches the method and path',
  },
  [ErrorCode.UserNotFound]: {
    status: HttpStatus.NOT_FOUND,
    description: 'The user does not exist',
  },
  [ErrorCode.ProjectNotFound]: {
    status: HttpStatus.NOT_FOUND,
    description: 'The project does not exist or the current user is not its member',
  },
  [ErrorCode.ProjectMemberNotFound]: {
    status: HttpStatus.NOT_FOUND,
    description: 'The user is not a member of the project',
  },
  [ErrorCode.TaskNotFound]: {
    status: HttpStatus.NOT_FOUND,
    description: 'The task does not exist or belongs to a project the current user cannot see',
  },
  [ErrorCode.AttachmentNotFound]: {
    status: HttpStatus.NOT_FOUND,
    description:
      'The attachment does not exist or belongs to a project the current user cannot see',
  },
  [ErrorCode.CommentNotFound]: {
    status: HttpStatus.NOT_FOUND,
    description: 'The comment does not exist or belongs to a project the current user cannot see',
  },
  [ErrorCode.ProjectKeyTaken]: {
    status: HttpStatus.CONFLICT,
    description: 'Another project already uses this key',
  },
  [ErrorCode.ProjectMemberExists]: {
    status: HttpStatus.CONFLICT,
    description: 'The user is already a member of the project',
  },
  [ErrorCode.LastProjectOwner]: {
    status: HttpStatus.CONFLICT,
    description: 'A project must keep at least one owner',
  },
  [ErrorCode.FileTooLarge]: {
    status: HttpStatus.PAYLOAD_TOO_LARGE,
    description: 'The uploaded file exceeds the size limit',
  },
  [ErrorCode.AssigneeNotProjectMember]: {
    status: HttpStatus.UNPROCESSABLE_ENTITY,
    description: 'A task can only be assigned to a member of its project',
  },
  [ErrorCode.InternalError]: {
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Unexpected server error',
  },
  [ErrorCode.NotImplemented]: {
    status: HttpStatus.NOT_IMPLEMENTED,
    description: 'The operation is declared in the contract but not implemented yet',
  },
  [ErrorCode.ServiceUnavailable]: {
    status: HttpStatus.SERVICE_UNAVAILABLE,
    description: 'A dependency of the API is not reachable',
  },
};
