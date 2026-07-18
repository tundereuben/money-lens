import { Component, EventEmitter, inject, Output, signal } from '@angular/core';
import { Transaction } from '../../../core/services/transaction';
import { Expense } from '../../../core/models/expense.model';

@Component({
  selector: 'app-voice-input',
  imports: [],
  templateUrl: './voice-input.html',
  styleUrl: './voice-input.css',
})
export class VoiceInput {
  // UI Reactive States using Angular Signals
  isRecording = signal<boolean>(false);
  isUploading = signal<boolean>(false);
  statusMessage = signal<string>('Ready to record');
  transactionService = inject(Transaction);

  @Output() voiceResponse = new EventEmitter<Expense[]>();

  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];


  async startRecording() {
    this.audioChunks = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(stream);

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, { type: this.mediaRecorder?.mimeType || 'audio/webm' });
        this.uploadVoicePrompt(audioBlob);

        // Cleanup mic stream
        stream.getTracks().forEach(track => track.stop());
      };

      this.mediaRecorder.start();
      this.isRecording.set(true);
      this.statusMessage.set('Recording... speak now.');
    } catch (error) {
      this.statusMessage.set('Microphone access denied.');
    }
  }

  stopRecording() {
    if (this.mediaRecorder && this.isRecording()) {
      this.mediaRecorder.stop();
      this.isRecording.set(false);
    }
  }

  private async uploadVoicePrompt(audioBlob: Blob) {
    this.isUploading.set(true);
    this.statusMessage.set('Sending audio to service...');

    try {
      const formData = new FormData();

      formData.append(
        'file',
        audioBlob,
        'recording.webm'
      );


      this.transactionService.processVoiceInput(formData).subscribe({
        next: (response) => {
          this.statusMessage.set('Audio successfully processed!');
          console.log('Service Response:', response);
          this.voiceResponse.emit(response as Expense[]);
        },
        error: (error) => {
          this.statusMessage.set('Failed to send audio.');
        },
      });
    } catch (error) {
      this.statusMessage.set('Failed to send audio.');
    } finally {
      this.isUploading.set(false);
    }
  }

}
