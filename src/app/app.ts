import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from "./layout/footer/footer";
import { Navbar } from "./layout/navbar/navbar";
import { ToastModule } from 'primeng/toast';
import { Toast } from 'primeng/toast';

@Component({
  selector: 'app-root',
  imports: [Footer, Navbar, RouterOutlet, ToastModule, Toast],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('money-lens-fe');
}
