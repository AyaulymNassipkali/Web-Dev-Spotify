import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlayerService } from '../../services/player.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-player',
  templateUrl: './player.component.html',
  styleUrls: ['./player.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class PlayerComponent implements OnInit, OnDestroy {   // ← обязательно должен быть export class

  currentTrack: any = null;
  isPlaying = false;
  progress = 0;
  currentTime = 0;
  duration = 0;
  volume = 80;

  private subscriptions = new Subscription();

  constructor(public playerService: PlayerService) { }

  ngOnInit(): void {
    this.subscriptions.add(
      this.playerService.currentTrack$.subscribe(track => {
        this.currentTrack = track;
      })
    );

    this.subscriptions.add(
      this.playerService.isPlaying$.subscribe(playing => {
        this.isPlaying = playing;
      })
    );

    this.subscriptions.add(
      this.playerService.progress$.subscribe(progress => {
        this.progress = progress || 0;
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  togglePlay(): void {
    this.playerService.togglePlay();
  }

  togglePlayPause(): void {
    this.togglePlay();
  }

  stop(): void {
    this.playerService.stop();
  }

  seek(event: any): void {
    const percentage = parseFloat(event.target.value);
    this.playerService.seek(percentage);
  }

  setCurrentTime(event: any): void {
    this.seek(event);
  }

  setVolume(event: any): void {
    this.volume = parseFloat(event.target.value);
  }

  formatTime(seconds: number): string {
    if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
  }
}