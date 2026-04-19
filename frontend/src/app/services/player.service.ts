import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PlayerService {
  private audio: HTMLAudioElement | null = null;
  private isBrowser = false;

  private currentTrackSubject = new BehaviorSubject<any>(null);
  private isPlayingSubject = new BehaviorSubject<boolean>(false);
  private progressSubject = new BehaviorSubject<number>(0);

  currentTrack$ = this.currentTrackSubject.asObservable();
  isPlaying$ = this.isPlayingSubject.asObservable();
  progress$ = this.progressSubject.asObservable();

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (this.isBrowser) {
      this.audio = new Audio();
      this.setupAudioEvents();
    }
  }

  private setupAudioEvents() {
    if (!this.audio) return;

    this.audio.ontimeupdate = () => {
      if (this.audio && this.audio.duration) {
        const progress = (this.audio.currentTime / this.audio.duration) * 100;
        this.progressSubject.next(progress);
      }
    };

    this.audio.onended = () => {
      this.isPlayingSubject.next(false);
    };

    this.audio.onerror = (e) => {
      console.error('Audio error:', e);
      this.isPlayingSubject.next(false);
    };
  }

  play(track: any): void {
    if (!this.isBrowser || !this.audio) return;

    const audioUrl = track.audio_file || track.preview_url || track.audioUrl;
    if (!audioUrl) {
      alert('У этого трека нет аудио!');
      return;
    }

    if (this.currentTrackSubject.value?.id === track.id) {
      this.togglePlay();
      return;
    }

    this.audio.src = audioUrl;
    this.audio.load();

    this.audio.play()
      .then(() => {
        this.currentTrackSubject.next(track);
        this.isPlayingSubject.next(true);
      })
      .catch(err => console.error('Play failed:', err));
  }

  togglePlay(): void {
    if (!this.audio) return;
    if (this.audio.paused) {
      this.audio.play();
      this.isPlayingSubject.next(true);
    } else {
      this.audio.pause();
      this.isPlayingSubject.next(false);
    }
  }

  stop(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.isPlayingSubject.next(false);
      this.currentTrackSubject.next(null);
    }
  }

  seek(percentage: number): void {
    if (this.audio && this.audio.duration) {
      this.audio.currentTime = (this.audio.duration * percentage) / 100;
    }
  }
}