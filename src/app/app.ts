import { Component, OnDestroy, OnInit, signal, computed } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {
  hours = signal('00');
  minutes = signal('00');
  seconds = signal('00');
  isPast = signal(false);
  
  showSettings = signal(false);
  soundEnabled = signal(false);
  
  isLight = signal(false);
  counterColor = signal('#f59e0b');
  
  chime1m = signal(true);
  soundType1m = signal('ding');
  
  chime30m = signal(false);
  soundType30m = signal('pop');
  
  chime60m = signal(false);
  soundType60m = signal('chime');
  
  soundTypeCompletion = signal('celebration');
  
  targetHour = signal(17);
  targetMinute = signal(0);
  targetTimeStr = signal('17:00');
  
  displayTime = computed(() => {
    let h = this.targetHour();
    const m = this.targetMinute().toString().padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    h = h ? h : 12; // the hour '0' should be '12'
    if (m === '00') {
      return `${h} ${ampm}`;
    }
    return `${h}:${m} ${ampm}`;
  });
  
  wordsInputStr = signal('Keep Going!, Almost There!, You Got This!, Finish Strong!, Stay Focused!, One Last Push!, Make It Count!, Wrap It Up!');
  
  motivationalWords = signal<Array<{text: string, top: string, left: string, duration: string, delay: string}>>([]);
  
  private timer: any;
  private lastMinuteBeeped: number | null = null;

  ngOnInit() {
    this.loadSettings();
    this.generateWords();
    this.updateTime();
    this.timer = setInterval(() => this.updateTime(), 1000);
  }

  ngOnDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  toggleSettings() {
    this.showSettings.set(!this.showSettings());
  }

  toggleSound() {
    this.soundEnabled.set(!this.soundEnabled());
    this.saveSettings();
    if (this.soundEnabled()) {
      this.playSound(this.soundType1m());
    }
  }

  onSoundType1mChange(event: any) {
    this.soundType1m.set(event.target.value);
    this.saveSettings();
    if (this.soundEnabled() && this.chime1m()) {
      this.playSound(this.soundType1m());
    }
  }

  onSoundType30mChange(event: any) {
    this.soundType30m.set(event.target.value);
    this.saveSettings();
    if (this.soundEnabled() && this.chime30m()) {
      this.playSound(this.soundType30m());
    }
  }

  onSoundType60mChange(event: any) {
    this.soundType60m.set(event.target.value);
    this.saveSettings();
    if (this.soundEnabled() && this.chime60m()) {
      this.playSound(this.soundType60m());
    }
  }

  onSoundTypeCompletionChange(event: any) {
    this.soundTypeCompletion.set(event.target.value);
    this.saveSettings();
    if (this.soundEnabled()) {
      this.playSound(this.soundTypeCompletion());
    }
  }

  toggleChime1m() {
    this.chime1m.set(!this.chime1m());
    this.saveSettings();
  }

  toggleChime30m() {
    this.chime30m.set(!this.chime30m());
    this.saveSettings();
  }

  toggleChime60m() {
    this.chime60m.set(!this.chime60m());
    this.saveSettings();
  }

  onTimeChange(event: any) {
    const val = event.target.value;
    this.targetTimeStr.set(val);
    const parts = val.split(':');
    if (parts.length === 2) {
      this.targetHour.set(parseInt(parts[0], 10));
      this.targetMinute.set(parseInt(parts[1], 10));
      this.saveSettings();
      this.updateTime();
    }
  }

  toggleTheme() {
    this.isLight.set(!this.isLight());
    this.saveSettings();
  }

  onColorChange(event: any) {
    this.counterColor.set(event.target.value);
    this.saveSettings();
  }

  onWordsChange(event: any) {
    this.wordsInputStr.set(event.target.value);
    this.generateWords();
    this.saveSettings();
  }

  private generateWords() {
    const texts = this.wordsInputStr().split(',').map(w => w.trim()).filter(w => w.length > 0);
    const predefinedPositions = [
      { top: "10%", left: "5%", duration: "6s", delay: "0s" },
      { top: "80%", left: "15%", duration: "8s", delay: "2s" },
      { top: "20%", left: "80%", duration: "7s", delay: "4s" },
      { top: "70%", left: "85%", duration: "9s", delay: "1s" },
      { top: "40%", left: "10%", duration: "10s", delay: "5s" },
      { top: "50%", left: "75%", duration: "8s", delay: "3s" },
      { top: "15%", left: "45%", duration: "7s", delay: "6s" },
      { top: "85%", left: "50%", duration: "11s", delay: "7s" },
    ];
    
    const words = texts.map((text, i) => {
      const pos = predefinedPositions[i % predefinedPositions.length];
      return { text, top: pos.top, left: pos.left, duration: pos.duration, delay: pos.delay };
    });
    this.motivationalWords.set(words);
  }

  private loadSettings() {
    try {
      const savedTime = localStorage.getItem('targetTime');
      if (savedTime) {
        this.targetTimeStr.set(savedTime);
        const parts = savedTime.split(':');
        if (parts.length === 2) {
          this.targetHour.set(parseInt(parts[0], 10));
          this.targetMinute.set(parseInt(parts[1], 10));
        }
      }
      const savedWords = localStorage.getItem('motivationalWords');
      if (savedWords) {
        this.wordsInputStr.set(savedWords);
      }
      const savedSound = localStorage.getItem('soundEnabled');
      if (savedSound) {
        this.soundEnabled.set(savedSound === 'true');
      }
      
      const savedTheme = localStorage.getItem('isLight');
      if (savedTheme) {
        this.isLight.set(savedTheme === 'true');
      }
      
      const savedColor = localStorage.getItem('counterColor');
      if (savedColor) {
        this.counterColor.set(savedColor);
      }
      
      const st1m = localStorage.getItem('soundType1m');
      if (st1m) this.soundType1m.set(st1m);
      
      const st30m = localStorage.getItem('soundType30m');
      if (st30m) this.soundType30m.set(st30m);
      
      const st60m = localStorage.getItem('soundType60m');
      if (st60m) this.soundType60m.set(st60m);
      
      const stc = localStorage.getItem('soundTypeCompletion');
      if (stc) this.soundTypeCompletion.set(stc);
      
      const s1m = localStorage.getItem('chime1m');
      if (s1m) this.chime1m.set(s1m === 'true');
      
      const s30m = localStorage.getItem('chime30m');
      if (s30m) this.chime30m.set(s30m === 'true');
      
      const s60m = localStorage.getItem('chime60m');
      if (s60m) this.chime60m.set(s60m === 'true');
    } catch (e) {
      // ignore
    }
  }

  private saveSettings() {
    try {
      localStorage.setItem('targetTime', this.targetTimeStr());
      localStorage.setItem('motivationalWords', this.wordsInputStr());
      localStorage.setItem('soundEnabled', this.soundEnabled().toString());
      localStorage.setItem('isLight', this.isLight().toString());
      localStorage.setItem('counterColor', this.counterColor());
      
      localStorage.setItem('soundType1m', this.soundType1m());
      localStorage.setItem('soundType30m', this.soundType30m());
      localStorage.setItem('soundType60m', this.soundType60m());
      localStorage.setItem('soundTypeCompletion', this.soundTypeCompletion());
      
      localStorage.setItem('chime1m', this.chime1m().toString());
      localStorage.setItem('chime30m', this.chime30m().toString());
      localStorage.setItem('chime60m', this.chime60m().toString());
    } catch (e) {
      // ignore
    }
  }

  private playSound(type: string) {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContext();
      
      if (type === 'pop') {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.05);
        gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      } else if (type === 'chime') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc2.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
        gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);
        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 1.0);
        osc2.stop(ctx.currentTime + 1.0);
      } else if (type === 'happy') {
        const notes = [
          523.25, // C5
          659.25, // E5
          783.99, // G5
          1046.50, // C6
          783.99, // G5
          659.25, // E5
          523.25, // C5
          1046.50 // C6 sustained
        ];
        
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();
          
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + (i * 0.15));
          
          gainNode.gain.setValueAtTime(0, ctx.currentTime + (i * 0.15));
          gainNode.gain.linearRampToValueAtTime(0.1, ctx.currentTime + (i * 0.15) + 0.05);
          
          if (i === notes.length - 1) {
            gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (i * 0.15) + 4.0);
            osc.connect(gainNode);
            gainNode.connect(ctx.destination);
            osc.start(ctx.currentTime + (i * 0.15));
            osc.stop(ctx.currentTime + (i * 0.15) + 4.0);
          } else {
            gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (i * 0.15) + 0.5);
            osc.connect(gainNode);
            gainNode.connect(ctx.destination);
            osc.start(ctx.currentTime + (i * 0.15));
            osc.stop(ctx.currentTime + (i * 0.15) + 0.5);
          }
        });
      } else if (type === 'celebration') {
        const notes = [
          { f: 523.25, d: 0.2 }, // C5
          { f: 659.25, d: 0.2 }, // E5
          { f: 783.99, d: 0.2 }, // G5
          { f: 1046.50, d: 0.6 }, // C6
          { f: 783.99, d: 0.2 }, // G5
          { f: 1046.50, d: 0.8 }  // C6
        ];
        
        let startTime = ctx.currentTime;
        notes.forEach((note) => {
          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();
          
          osc.type = 'square';
          osc.frequency.setValueAtTime(note.f, startTime);
          
          gainNode.gain.setValueAtTime(0, startTime);
          gainNode.gain.linearRampToValueAtTime(0.2, startTime + 0.05);
          gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + note.d);
          
          osc.connect(gainNode);
          gainNode.connect(ctx.destination);
          
          osc.start(startTime);
          osc.stop(startTime + note.d);
          
          startTime += note.d;
        });
      } else if (type === 'retro') {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
        gainNode.gain.setValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else {
        // default 'ding'
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.5);
      }
    } catch (e) {
      console.error('Audio playback failed', e);
    }
  }

  private previousIsPast: boolean | null = null;

  private updateTime() {
    const now = new Date();
    
    // Get the UTC-4 date components by shifting UTC time by -4 hours
    const dateInUTC4 = new Date(now.getTime() - 4 * 60 * 60 * 1000);
    
    const year = dateInUTC4.getUTCFullYear();
    const month = dateInUTC4.getUTCMonth();
    const day = dateInUTC4.getUTCDate();
    
    const targetUTC_Hour = this.targetHour() + 4;
    const targetUTC_Minute = this.targetMinute();
    
    const targetTimeUTC = Date.UTC(year, month, day, targetUTC_Hour, targetUTC_Minute, 0, 0);
    
    const diffMs = targetTimeUTC - now.getTime();
    
    const isPastNow = diffMs <= 0;
    this.isPast.set(isPastNow);
    
    if (this.previousIsPast === false && isPastNow) {
      if (this.soundEnabled()) {
        this.playSound(this.soundTypeCompletion());
      }
    }
    this.previousIsPast = isPastNow;
    
    if (isPastNow) {
      this.hours.set('00');
      this.minutes.set('00');
      this.seconds.set('00');
    } else {
      const h = Math.floor(diffMs / (1000 * 60 * 60));
      const m = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diffMs % (1000 * 60)) / 1000);
      
      this.hours.set(h.toString().padStart(2, '0'));
      this.minutes.set(m.toString().padStart(2, '0'));
      this.seconds.set(s.toString().padStart(2, '0'));
      
      const currentMinute = now.getMinutes();
      
      if (this.lastMinuteBeeped !== null && this.lastMinuteBeeped !== currentMinute && this.soundEnabled()) {
        let soundToPlay: string | null = null;
        
        if (currentMinute === 0 && this.chime60m()) {
          soundToPlay = this.soundType60m();
        } else if (currentMinute % 30 === 0 && this.chime30m()) {
          soundToPlay = this.soundType30m();
        } else if (this.chime1m()) {
          soundToPlay = this.soundType1m();
        }
        
        if (soundToPlay) {
          this.playSound(soundToPlay);
        }
      }
      this.lastMinuteBeeped = currentMinute;
    }
  }
}
