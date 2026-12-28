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

import {Component, EventEmitter, Input, OnChanges, Output, QueryList, SimpleChanges, ViewChildren} from '@angular/core';
import {MatIcon} from '@angular/material/icon';
import {MatButton, MatFabButton} from '@angular/material/button';

import {UploadItemComponent} from './upload-item/upload-item.component';
import {IUploadEvent, IUploadResult} from './ngface-file-upload.type';
import {MatBadge} from '@angular/material/badge';
import {HttpErrorResponse, HttpEventType} from '@angular/common/http';

export interface FileStatus
{
  file: File;
  uploaded: boolean;
}

// Adapted this project to my needs: https://github.com/nishantmc/angular-material-fileupload.git

@Component({
    selector: 'ngface-file-upload',
    imports: [
    MatIcon,
    MatFabButton,
    MatButton,
    UploadItemComponent,
    MatBadge
],
    templateUrl: './ngface-file-upload.component.html',
    styleUrl: './ngface-file-upload.component.scss'
})
export class NgfaceFileUploadComponent implements OnChanges
{
  @ViewChildren(UploadItemComponent)
  fileUploads!: QueryList<UploadItemComponent>;

  @Input()
  httpUrl!: string;

  @Input()
  fileType = '*';

  @Input()
  multiple = false;

  @Input()
  autoReset = true;

  @Input()
  reset = false;

  @Input()
  uploadAllColor = 'primary';

  @Input()
  uploadAllLabel = 'Upload All';

  @Input()
  removeAllColor = 'primary';

  @Input()
  removeAllLabel = 'Remove All';

  @Input()
  dropZoneText = 'Select or drag and drop files here';

  @Output() onUpload: EventEmitter<IUploadEvent> = new EventEmitter<IUploadEvent>();

  @Output() onQueued: EventEmitter<File | undefined> = new EventEmitter<File | undefined>();

  /** Emitted when the upload of all files has been started, see onAllFinished */
  @Output() onAllUploaded: EventEmitter<void> = new EventEmitter<void>();

  /** Emitted after uploadAll(), when there are no more running uploads */
  @Output() onAllFinished: EventEmitter<IUploadResult> = new EventEmitter<IUploadResult>();

  private runningFiles = new Set<File>();
  private result: IUploadResult = {uploaded: [], failed: []};


  public files: Array<FileStatus> = [];


  ngOnChanges(changes: SimpleChanges): void
  {
    if (this.reset)
    {
      this.files = [];
      this.runningFiles.clear();
    }
  }


  onFileInput($event: Event): void
  {
    const target = $event.target as HTMLInputElement;

    if (target.files)
    {
      for (let i = 0; i < target.files.length; i++)
      {
        this.files.push({file: target.files[i], uploaded: false});
        console.log(`${i}: ${target.files[i].name}`);
        this.onQueued.emit(target.files[i]);
      }
      console.log(`Added ${this.files.length} files to the queue`);
    }
  }

  uploadAll(): void
  {
    this.startWaitingForAll();
    this.fileUploads.forEach((fileUpload) =>
    {
      fileUpload.upload();
    });
    this.onAllUploaded.emit();
  }


  removeAll(): void
  {
    this.onQueued.emit(undefined);
    for (let i = this.files.length - 1; i >= 0; i--)
    {
      if (!this.files[i].uploaded)
      {
        this.files.splice(i, 1);
      }
    }
    this.runningFiles.clear();
  }


  removeItem($event: UploadItemComponent): void
  {
    this.onQueued.emit(undefined);
    for (let i = 0; i < this.files.length; i++)
    {
      if ($event.file === this.files[i].file)
      {
        this.files.splice(i, 1);
      }
    }
    this.finishFile($event.file);
  }


  emitUpload($event: IUploadEvent)
  {
    for (let i = 0; i < this.files.length; i++)
    {
      if ($event.file === this.files[i].file)
      {
        if ($event.event.type === 4)
        {
          if (this.autoReset)
          {
            this.files.splice(i, 1);
          }
          else
          {
            this.files[i].uploaded = true;
          }
        }
      }
    }
    this.onUpload.emit($event);

    if ($event.event.type === HttpEventType.Response)
    {
      this.finishFile($event.file, this.result.uploaded);
    }
    else if ($event.event instanceof HttpErrorResponse)
    {
      this.finishFile($event.file, this.result.failed);
    }
  }


  private startWaitingForAll(): void
  {
    if (this.runningFiles.size === 0)
    {
      this.result = {uploaded: [], failed: []};
    }
    this.files.filter(i => !i.uploaded).forEach(i => this.runningFiles.add(i.file));
  }


  /** A removed file belongs neither to the uploaded nor to the failed ones */
  private finishFile(file: File, resultFiles?: File[]): void
  {
    if (!this.runningFiles.delete(file))
    {
      return;
    }

    resultFiles?.push(file);
    if (this.runningFiles.size === 0)
    {
      this.onAllFinished.emit(this.result);
    }
  }


  public getCountOpen(): number
  {
    let sum = 0;
    for (let i = 0; i < this.files.length; i++)
    {
      if (!this.files[i].uploaded)
      {
        sum++;
      }
    }
    return sum;
  }


  public getBadge(): string
  {
    let countOpen = this.getCountOpen();
    if (countOpen == 0)
    {
      return '';
    }
    return countOpen.toString();
  }
}
