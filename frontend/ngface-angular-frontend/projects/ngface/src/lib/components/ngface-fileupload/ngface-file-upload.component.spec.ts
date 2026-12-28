/*
 * Copyright 2020-2025 the original author or authors.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {NgfaceFileUploadComponent} from './ngface-file-upload.component';

describe('NgfaceFileUploadComponent', () =>
{
  let component: NgfaceFileUploadComponent;
  let fixture: ComponentFixture<NgfaceFileUploadComponent>;
  let http: HttpTestingController;
  let events: string[];

  beforeEach(() =>
  {
    TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]});
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(NgfaceFileUploadComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('httpUrl', '/files');
    fixture.componentRef.setInput('multiple', true);

    events = [];
    component.onAllUploaded.subscribe(() => events.push('started'));
    component.onAllFinished.subscribe(result =>
      events.push(`uploaded: ${result.uploaded.map(f => f.name)}, failed: ${result.failed.map(f => f.name)}`));

    component.files = ['a.pdf', 'b.pdf'].map(name => ({file: new File(['x'], name), uploaded: false}));
    fixture.detectChanges();
  });


  it('should notify when all uploads have finished', () =>
  {
    component.uploadAll();
    const requests = http.match('/files');
    expect(events).toEqual(['started']);

    requests[0].flush({});
    fixture.detectChanges();
    expect(events).toEqual(['started']);

    requests[1].flush('error', {status: 500, statusText: 'Error'});
    expect(events).toEqual(['started', 'uploaded: a.pdf, failed: b.pdf']);
  });


  it('should not wait for a removed file', () =>
  {
    component.uploadAll();
    http.match('/files')[0].flush({});
    fixture.detectChanges();

    component.removeItem(component.fileUploads.first);

    expect(events).toEqual(['started', 'uploaded: a.pdf, failed: ']);
  });


  it('should start a new result for the next upload', () =>
  {
    component.uploadAll();
    const requests = http.match('/files');
    requests[0].flush({});
    requests[1].flush('error', {status: 500, statusText: 'Error'});
    fixture.detectChanges();

    component.uploadAll();
    http.match('/files')[0].flush({});

    expect(events.slice(2)).toEqual(['started', 'uploaded: b.pdf, failed: ']);
  });


  it('should not notify when a single file is uploaded', () =>
  {
    component.fileUploads.first.upload();
    http.match('/files')[0].flush({});

    expect(events).toEqual([]);
  });
});
