import { Component, input, output } from '@angular/core';

// חלון אישור כללי - מציג שאלה ומודיע מה המשתמש בחר
@Component({
  selector: 'app-confirm-dialog',
  styleUrl: './confirm-dialog.css',
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  message = input('האם אתה בטוח?');
  details = input('');          // הסבר נוסף מתחת לשאלה (ריק = בלי)
  confirmed = output<void>();   // לחצו "אישור"
  cancelled = output<void>();   // לחצו "ביטול"
}
