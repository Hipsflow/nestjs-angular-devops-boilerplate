import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateExampleDto } from './dto/create-example.dto';
import { UpdateExampleDto } from './dto/update-example.dto';
import { Example } from './example.entity';
import {
  EXAMPLES_REPOSITORY,
  type ExamplesRepository,
} from './examples.repository';

@Injectable()
export class ExamplesService {
  constructor(
    @Inject(EXAMPLES_REPOSITORY)
    private readonly repository: ExamplesRepository,
  ) {}

  findAll(): Promise<Example[]> {
    return this.repository.findAll();
  }

  async findOne(id: string): Promise<Example> {
    const example = await this.repository.findOne(id);
    if (!example) throw new NotFoundException(`Example ${id} was not found`);
    return example;
  }

  create(input: CreateExampleDto): Promise<Example> {
    return this.repository.create(input);
  }

  async update(id: string, input: UpdateExampleDto): Promise<Example> {
    return this.repository.update(await this.findOne(id), input);
  }

  async remove(id: string): Promise<void> {
    await this.repository.remove(await this.findOne(id));
  }
}
