import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { of, throwError } from 'rxjs';
import { MessageDialogComponent } from './message-dialog';
import { MessageDialogConfig } from '../message-dialog.config';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('MessageDialogComponent', () => {
  let component: MessageDialogComponent;
  let fixture: ComponentFixture<MessageDialogComponent>;
  let mockDialogRef: MatDialogRef<MessageDialogComponent>;
  let mockDialogData: MessageDialogConfig;

  beforeEach(async () => {
    mockDialogRef = jasmine.createSpyObj('MatDialogRef', ['close']);

    await TestBed.configureTestingModule({
      imports: [
        MessageDialogComponent,
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        NoopAnimationsModule
      ],
      providers: [
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: {} }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MessageDialogComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('Title display', () => {
    it('should display custom title if provided', () => {
      mockDialogData = { type: 'Aviso', message: 'Test message', title: 'Custom Title' };
      TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockDialogData });
      fixture.detectChanges();
      expect(component.title()).toBe('Custom Title');
    });

    it('should display default title for Aviso type', () => {
      mockDialogData = { type: 'Aviso', message: 'Test message' };
      TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockDialogData });
      fixture.detectChanges();
      expect(component.title()).toBe('Aviso');
    });

    it('should display default title for Atenção type', () => {
      mockDialogData = { type: 'Atenção', message: 'Test message' };
      TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockDialogData });
      fixture.detectChanges();
      expect(component.title()).toBe('Atenção');
    });

    it('should display default title for Confirmação type', () => {
      mockDialogData = { type: 'Confirmação', message: 'Test message' };
      TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockDialogData });
      fixture.detectChanges();
      expect(component.title()).toBe('Confirmação');
    });
  });

  describe('Action buttons and closing behavior', () => {
    it('should close dialog with confirmed: false when onCloseClick is called without action_cancel', () => {
      mockDialogData = { type: 'Aviso', message: 'Test message' };
      TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockDialogData });
      fixture.detectChanges();
      component.onCloseClick();
      expect(mockDialogRef.close).toHaveBeenCalledWith({ confirmed: false });
    });

    it('should execute action_cancel and close dialog when onCloseClick is called with action_cancel', (done) => {
      const mockAction = jasmine.createSpy('action_cancel').and.returnValue(of(true));
      mockDialogData = { type: 'Aviso', message: 'Test message', action_cancel: mockAction };
      TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockDialogData });
      fixture.detectChanges();
      component.onCloseClick();
      expect(component.isProcessing()).toBeTrue();
      expect(component.currentAction()).toBe('cancel');
      mockAction().subscribe(() => {
        expect(mockAction).toHaveBeenCalled();
        expect(mockDialogRef.close).toHaveBeenCalledWith({ confirmed: false });
        expect(component.isProcessing()).toBeFalse();
        done();
      });
    });

    it('should close dialog with confirmed: false when onCancelClick is called without action_cancel', () => {
      mockDialogData = { type: 'Aviso', message: 'Test message' };
      TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockDialogData });
      fixture.detectChanges();
      component.onCancelClick();
      expect(mockDialogRef.close).toHaveBeenCalledWith({ confirmed: false });
    });

    it('should execute action_cancel and close dialog when onCancelClick is called with action_cancel', (done) => {
      const mockAction = jasmine.createSpy('action_cancel').and.returnValue(of(true));
      mockDialogData = { type: 'Aviso', message: 'Test message', action_cancel: mockAction };
      TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockDialogData });
      fixture.detectChanges();
      component.onCancelClick();
      expect(component.isProcessing()).toBeTrue();
      expect(component.currentAction()).toBe('cancel');
      mockAction().subscribe(() => {
        expect(mockAction).toHaveBeenCalled();
        expect(mockDialogRef.close).toHaveBeenCalledWith({ confirmed: false });
        expect(component.isProcessing()).toBeFalse();
        done();
      });
    });

    it('should close dialog with confirmed: true when onConfirmClick is called without action_confirm', () => {
      mockDialogData = { type: 'Confirmação', message: 'Test message' };
      TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockDialogData });
      fixture.detectChanges();
      component.onConfirmClick();
      expect(mockDialogRef.close).toHaveBeenCalledWith({ confirmed: true });
    });

    it('should execute action_confirm and close dialog when onConfirmClick is called with action_confirm', (done) => {
      const mockAction = jasmine.createSpy('action_confirm').and.returnValue(of(true));
      mockDialogData = { type: 'Confirmação', message: 'Test message', action_confirm: mockAction, label_confirm: 'Confirm' };
      TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockDialogData });
      fixture.detectChanges();
      component.onConfirmClick();
      expect(component.isProcessing()).toBeTrue();
      expect(component.currentAction()).toBe('confirm');
      mockAction().subscribe(() => {
        expect(mockAction).toHaveBeenCalled();
        expect(mockDialogRef.close).toHaveBeenCalledWith({ confirmed: true });
        expect(component.isProcessing()).toBeFalse();
        done();
      });
    });

    it('should not close dialog and show error on action_confirm error', (done) => {
      const mockError = new Error('Action failed');
      const mockAction = jasmine.createSpy('action_confirm').and.returnValue(throwError(() => mockError));
      mockDialogData = { type: 'Confirmação', message: 'Test message', action_confirm: mockAction, label_confirm: 'Confirm' };
      TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockDialogData });
      fixture.detectChanges();
      component.onConfirmClick();
      expect(component.isProcessing()).toBeTrue();
      expect(component.currentAction()).toBe('confirm');
      mockAction().subscribe({
        error: () => {
          expect(mockAction).toHaveBeenCalled();
          expect(mockDialogRef.close).not.toHaveBeenCalled();
          expect(component.isProcessing()).toBeFalse();
          expect(component.errorOccurred()).toBeTrue();
          expect(component.errorMessage()).toBe('Action failed');
          done();
        }
      });
    });

    it('should throw error if action_confirm is provided without label_confirm', () => {
      mockDialogData = { type: 'Confirmação', message: 'Test message', action_confirm: () => of(true) };
      TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: mockDialogData });
      expect(() => fixture.detectChanges()).toThrowError('label_confirm é obrigatório quando action_confirm é fornecido.');
    });
  });

  describe('Error details visibility', () => {
    it('should toggle showFullError', () => {
      fixture.detectChanges();
      expect(component.showFullError()).toBeFalse();
      component.toggleErrorDetails();
      expect(component.showFullError()).toBeTrue();
      component.toggleErrorDetails();
      expect(component.showFullError()).toBeFalse();
    });
  });
});
