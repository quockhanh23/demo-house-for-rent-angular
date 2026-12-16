import {ComponentFixture, TestBed} from '@angular/core/testing';
import {PagerComponent} from './pager.component';

describe('PagerComponent', () => {
  let fixture: ComponentFixture<PagerComponent>;
  const buttons = (): HTMLButtonElement[] => Array.from(fixture.nativeElement.querySelectorAll('button'));

  beforeEach(() => {
    TestBed.configureTestingModule({declarations: [PagerComponent]});
    fixture = TestBed.createComponent(PagerComponent);
  });

  const show = (page: number, totalPages?: number) => {
    fixture.componentInstance.page = page;
    fixture.componentInstance.totalPages = totalPages;
    fixture.detectChanges();
  };

  it('disables buttons at the edges', () => {
    show(0);
    expect(buttons().map(b => b.disabled)).toEqual([true, true]);
  });

  it('emits the requested page', () => {
    const pages: number[] = [];
    fixture.componentInstance.pageChange.subscribe(p => pages.push(p));
    show(1, 3);
    expect(fixture.nativeElement.textContent).toContain('Trang 2/3');
    buttons().forEach(b => b.click());
    expect(pages).toEqual([0, 2]);
  });
});
