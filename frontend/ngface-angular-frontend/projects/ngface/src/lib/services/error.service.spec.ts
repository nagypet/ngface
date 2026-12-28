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

import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';

import { ErrorService } from './error.service';

describe('ErrorService', () => {
  let service: ErrorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ErrorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });


  describe('dialog', () => {
    const error = new HttpErrorResponse({status: 500});
    let dialog: MatDialog;

    beforeEach(() => {
      dialog = TestBed.inject(MatDialog);
      service.handleError(error);
    });

    it('should be opened only once for more errors', () => {
      service.handleError(error);

      expect(dialog.openDialogs.length).toBe(1);
    });

    it('should be opened again after it was closed from outside', async () => {
      const closed = firstValueFrom(dialog.openDialogs[0].afterClosed(), {defaultValue: undefined});
      dialog.closeAll();
      await closed;

      service.handleError(error);

      expect(dialog.openDialogs.length).toBe(1);
    });

    it('should keep track of the new dialog opened while the previous one is closing', async () => {
      const first = dialog.openDialogs[0];
      const closed = firstValueFrom(first.afterClosed(), {defaultValue: undefined});
      first.componentInstance.onOkClick();
      service.handleError(error);
      await closed;

      service.handleError(error);

      expect(dialog.openDialogs.length).toBe(1);
    });

    it('should release the error subject when closed', async () => {
      const currentError = dialog.openDialogs[0].componentInstance.inputData;
      expect(currentError.observed).toBe(true);
      const closed = firstValueFrom(dialog.openDialogs[0].afterClosed(), {defaultValue: undefined});
      dialog.openDialogs[0].componentInstance.onOkClick();
      await closed;

      expect(currentError.observed).toBe(false);
    });
  });
});
