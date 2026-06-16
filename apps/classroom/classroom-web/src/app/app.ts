import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Button } from 'primeng/button';
import { NgIcon } from '@ng-icons/core';

@Component({
  imports: [RouterModule, Button, NgIcon],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected title = 'Edinapp ClassRoom';
}
