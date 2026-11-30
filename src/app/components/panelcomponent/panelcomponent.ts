import { Component } from '@angular/core';
import { Menucomponent } from '../menucomponent/menucomponent';
import { Loginservice } from '../../services/loginservice';
import { Frasediacomponent } from '../frasediacomponent/frasediacomponent';

@Component({
  selector: 'app-panelcomponent',
  imports: [Menucomponent, Frasediacomponent],
  templateUrl: './panelcomponent.html',
  styleUrl: './panelcomponent.css',
})
export class Panelcomponent {
  constructor(public loginService: Loginservice) { }
}
