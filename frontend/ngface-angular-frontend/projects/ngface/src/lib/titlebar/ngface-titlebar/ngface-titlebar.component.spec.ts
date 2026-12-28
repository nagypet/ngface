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

import {ComponentFixture, TestBed} from '@angular/core/testing';
import {NgfaceWidgetFactory} from '../../widgets/ngface-widget-factory';
import {NgfaceTitlebarComponent} from './ngface-titlebar.component';

describe('NgfaceTitlebarComponent', () =>
{
  let fixture: ComponentFixture<NgfaceTitlebarComponent>;
  let countReady: number;

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(NgfaceTitlebarComponent);
    countReady = 0;
    fixture.componentInstance.ready.subscribe(() => countReady++);
  });


  // The ready event is fired asynchronously
  async function setInput(name: string, value: unknown): Promise<void>
  {
    fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    await new Promise(resolve => setTimeout(resolve));
  }


  function createFormdata()
  {
    const titlebar = NgfaceWidgetFactory.createTitlebar('titlebar', 'App', '1.0', {items: [], defaultItemId: ''}, []);
    return {id: 'form', title: '', widgets: {titlebar}};
  }


  it('should not be ready again when only the remaining time of the token changes', async () =>
  {
    await setInput('tokenValidSeconds', 90);
    expect(countReady).toBe(1);

    await setInput('tokenValidSeconds', 89);
    await setInput('tokenValidSeconds', 88);

    expect(countReady).toBe(1);
    expect(fixture.nativeElement.querySelector('.session-timeout').textContent.trim()).toBe('00:01:28');
  });


  it('should be ready again when the content changes', async () =>
  {
    await setInput('widgetid', 'titlebar');
    await setInput('formdata', createFormdata());

    expect(countReady).toBe(2);
  });
});
