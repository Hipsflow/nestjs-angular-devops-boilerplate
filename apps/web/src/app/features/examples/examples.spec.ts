import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { Example } from '../../shared/models/api.models';
import { Examples } from './examples';

describe('Examples', () => {
  const item: Example = {
    id: 'id',
    title: 'One',
    description: 'Demo',
    createdAt: 'now',
    updatedAt: 'now',
  };
  let api: jasmine.SpyObj<ApiService>;

  beforeEach(() => {
    api = jasmine.createSpyObj<ApiService>('ApiService', [
      'examples',
      'createExample',
      'updateExample',
      'deleteExample',
    ]);
    api.examples.and.returnValue(of([item]));
    api.createExample.and.returnValue(of(item));
    api.updateExample.and.returnValue(of(item));
    api.deleteExample.and.returnValue(of(undefined));
    TestBed.configureTestingModule({
      imports: [Examples],
      providers: [{ provide: ApiService, useValue: api }],
    });
  });

  it('loads, creates, edits, and removes examples', () => {
    const fixture = TestBed.createComponent(Examples);
    fixture.detectChanges();
    expect(fixture.componentInstance.examples).toEqual([item]);
    fixture.componentInstance.form.setValue({ title: 'New', description: '' });
    fixture.componentInstance.save();
    expect(api.createExample).toHaveBeenCalled();
    fixture.componentInstance.edit(item);
    fixture.componentInstance.save();
    expect(api.updateExample).toHaveBeenCalled();
    fixture.componentInstance.remove(item.id);
    expect(api.deleteExample).toHaveBeenCalled();
  });

  it('rejects invalid forms and reports load errors', () => {
    api.examples.and.returnValue(throwError(() => new Error()));
    const fixture = TestBed.createComponent(Examples);
    fixture.detectChanges();
    fixture.componentInstance.save();
    expect(api.createExample).not.toHaveBeenCalled();
    expect(fixture.componentInstance.error).toContain('load');
  });
});
