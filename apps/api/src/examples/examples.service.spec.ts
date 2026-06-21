import { NotFoundException } from '@nestjs/common';
import { MemoryExamplesRepository } from './examples.repository';
import { ExamplesService } from './examples.service';

describe('ExamplesService', () => {
  let service: ExamplesService;

  beforeEach(() => {
    service = new ExamplesService(new MemoryExamplesRepository());
  });

  it('creates, lists, reads, and updates an example', async () => {
    const created = await service.create({
      title: 'First',
      description: 'Initial',
    });
    expect(await service.findAll()).toEqual([created]);
    expect(await service.findOne(created.id)).toEqual(created);

    const updated = await service.update(created.id, { title: 'Updated' });
    expect(updated.title).toBe('Updated');
    expect(updated.description).toBe('Initial');
  });

  it('removes an example', async () => {
    const created = await service.create({
      title: 'Delete me',
      description: '',
    });
    await service.remove(created.id);
    await expect(service.findOne(created.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('rejects unknown examples', async () => {
    await expect(
      service.findOne('00000000-0000-4000-8000-000000000000'),
    ).rejects.toThrow('was not found');
  });
});
