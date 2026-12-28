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

import {FileDownloadUtils} from './file-download-utils';

describe('FileDownloadUtils', () =>
{
  [
    {header: 'attachment; filename="my file.pdf"', expected: 'my file.pdf'},
    {header: 'attachment; filename="a;b.pdf"; size=1', expected: 'a;b.pdf'},
    {header: 'attachment; filename=a.pdf', expected: 'a.pdf'},
    {header: 'attachment; filename=a.pdf; size=1', expected: 'a.pdf'},
    {header: 'attachment; filename="a.pdf"; filename*=UTF-8\'\'%C3%A1.pdf', expected: 'á.pdf'},
    {header: 'attachment', expected: 'downloaded-file'},
    {header: null, expected: 'downloaded-file'}
  ].forEach(({header, expected}) =>
    it(`should return ${expected} for ${header}`, () =>
      expect(FileDownloadUtils.getFilenameFromContentDisposition(header)).toBe(expected)));
});
