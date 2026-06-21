import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { Repository } from 'typeorm';
import { CreateExampleDto } from './dto/create-example.dto';
import { UpdateExampleDto } from './dto/update-example.dto';
import { Example } from './example.entity';

export const EXAMPLES_REPOSITORY = Symbol('EXAMPLES_REPOSITORY');

export interface ExamplesRepository {
  findAll(): Promise<Example[]>;
  findOne(id: string): Promise<Example | null>;
  create(input: CreateExampleDto): Promise<Example>;
  update(example: Example, input: UpdateExampleDto): Promise<Example>;
  remove(example: Example): Promise<void>;
}

@Injectable()
export class MemoryExamplesRepository implements ExamplesRepository {
  private readonly examples = new Map<string, Example>();

  findAll(): Promise<Example[]> {
    return Promise.resolve([...this.examples.values()]);
  }

  findOne(id: string): Promise<Example | null> {
    return Promise.resolve(this.examples.get(id) ?? null);
  }

  create(input: CreateExampleDto): Promise<Example> {
    const now = new Date();
    const example = {
      id: randomUUID(),
      title: input.title,
      description: input.description ?? '',
      createdAt: now,
      updatedAt: now,
    };
    this.examples.set(example.id, example);
    return Promise.resolve(example);
  }

  update(example: Example, input: UpdateExampleDto): Promise<Example> {
    const updated = { ...example, ...input, updatedAt: new Date() };
    this.examples.set(example.id, updated);
    return Promise.resolve(updated);
  }

  remove(example: Example): Promise<void> {
    this.examples.delete(example.id);
    return Promise.resolve();
  }
}

@Injectable()
export class PostgresExamplesRepository implements ExamplesRepository {
  constructor(
    @InjectRepository(Example) private readonly repository: Repository<Example>,
  ) {}

  findAll(): Promise<Example[]> {
    return this.repository.find({ order: { createdAt: 'DESC' } });
  }

  findOne(id: string): Promise<Example | null> {
    return this.repository.findOneBy({ id });
  }

  create(input: CreateExampleDto): Promise<Example> {
    return this.repository.save(this.repository.create(input));
  }

  update(example: Example, input: UpdateExampleDto): Promise<Example> {
    return this.repository.save(this.repository.merge(example, input));
  }

  async remove(example: Example): Promise<void> {
    await this.repository.remove(example);
  }
}
