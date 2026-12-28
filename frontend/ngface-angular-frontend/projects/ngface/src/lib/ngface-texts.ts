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

import {InjectionToken, Provider} from '@angular/core';

/** Texts of the widgets which are not sent by the backend */
export interface NgfaceTexts
{
  selectAll: string;
  blanks: string;
  listTruncated: string;
  clearFilter: string;
  search: string;
  ok: string;
  cancel: string;
  date: string;
  time: string;
  invalidDateFormat: string;
  invalidTimeFormat: string;
  errorOccurred: string;
  unknownError: string;
  timeout: string;
  close: string;
  technicalInfo: string;
  /** The unit of the file size */
  bytes: string;
  /** Between the uploaded and the total size */
  uploadedOf: string;
}

export const DEFAULT_NGFACE_TEXTS: Readonly<NgfaceTexts> = {
  selectAll: '(Select All)',
  blanks: '(Blanks)',
  listTruncated: 'The list is truncated...',
  clearFilter: 'Clear filter',
  search: 'Search...',
  ok: 'OK',
  cancel: 'Cancel',
  date: 'Date',
  time: 'Time',
  invalidDateFormat: 'Invalid date format!',
  invalidTimeFormat: 'Invalid time format!',
  errorOccurred: 'An error occurred!',
  unknownError: 'Unknown error',
  timeout: 'Timeout',
  close: 'Close',
  technicalInfo: 'Technical info',
  bytes: 'bytes',
  uploadedOf: 'of'
};

export const NGFACE_TEXTS = new InjectionToken<Readonly<NgfaceTexts>>('NGFACE_TEXTS', {
  providedIn: 'root',
  factory: () => DEFAULT_NGFACE_TEXTS
});

/** Overrides the given texts, the others keep their default value */
export function provideNgfaceTexts(texts: Partial<NgfaceTexts>): Provider
{
  return {provide: NGFACE_TEXTS, useValue: {...DEFAULT_NGFACE_TEXTS, ...texts}};
}
