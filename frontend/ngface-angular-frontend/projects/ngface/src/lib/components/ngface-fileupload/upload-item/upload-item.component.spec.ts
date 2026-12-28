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
import {provideNgfaceTexts} from '../../../ngface-texts';
import {UploadItemComponent} from './upload-item.component';

describe('UploadItemComponent', () =>
{
  const URL = '/upload';
  let fixture: ComponentFixture<UploadItemComponent>;
  let http: HttpTestingController;

  beforeEach(() =>
  {
    TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]});
    render();
  });


  function render(): void
  {
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(UploadItemComponent);
    fixture.componentRef.setInput('httpUrl', URL);
    fixture.componentRef.setInput('file', new File(['content'], 'file.txt'));
    fixture.detectChanges();
  }


  function getProgressText(): string
  {
    return fixture.nativeElement.querySelectorAll('.file-summary')[1].textContent.replace(/\s+/g, ' ').trim();
  }


  it('should not upload the file again while it is being uploaded or after it was uploaded', () =>
  {
    fixture.componentInstance.upload();
    fixture.componentInstance.upload();
    http.expectOne(URL).flush({});

    fixture.componentInstance.upload();
    http.expectNone(URL);
    expect(fixture.componentInstance.completed).toBe(true);
  });


  it('should be able to retry a failed upload', () =>
  {
    fixture.componentInstance.upload();
    http.expectOne(URL).flush(null, {status: 500, statusText: 'Error'});

    fixture.componentInstance.upload();
    http.expectOne(URL).flush({});

    expect(fixture.componentInstance.completed).toBe(true);
  });


  it('should display the progress', () =>
  {
    expect(getProgressText()).toBe('0% [0 of 7.0 bytes]');
  });


  it('should display the progress with the given texts', () =>
  {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideNgfaceTexts({bytes: 'bájt', uploadedOf: '/'})]
    });
    render();

    expect(getProgressText()).toBe('0% [0 / 7.0 bájt]');
  });
});
