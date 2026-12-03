import { TransactionHost } from '@nestjs-cls/transactional';
import type { TransactionalAdapterTypeOrm } from '@nestjs-cls/transactional-adapter-typeorm';
import { Injectable } from '@nestjs/common';
import type { Repository } from 'typeorm';
import {
  CommentRepository,
  type NewComment,
} from '../../../application/comments/comment.repository.js';
import {
  pageOffset,
  toPage,
  type Page,
  type PageRequest,
} from '../../../application/common/pagination.js';
import type { Comment } from '../../../domain/comments/comment.js';
import { CommentEntity } from '../entities/comment.entity.js';

@Injectable()
export class TypeOrmCommentRepository extends CommentRepository {
  constructor(private readonly transactions: TransactionHost<TransactionalAdapterTypeOrm>) {
    super();
  }

  private get comments(): Repository<CommentEntity> {
    return this.transactions.tx.getRepository(CommentEntity);
  }

  findById(id: string): Promise<Comment | null> {
    return this.comments.findOneBy({ id });
  }

  async findPageByTask(taskId: string, page: PageRequest): Promise<Page<Comment>> {
    const [items, total] = await this.comments.findAndCount({
      where: { taskId },
      order: { createdAt: 'ASC', id: 'ASC' },
      skip: pageOffset(page),
      take: page.perPage,
    });
    return toPage(items, total, page);
  }

  create(comment: NewComment): Promise<Comment> {
    return this.comments.save(comment);
  }

  async updateBody(id: string, body: string): Promise<Comment | null> {
    await this.comments.update({ id }, { body });
    const comment = await this.comments.findOneBy({ id });
    return comment;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.comments.delete({ id });
    return result.affected === 1;
  }
}
