/* eslint-disable class-methods-use-this */
import {
  Scene, Object3D, AmbientLight, DirectionalLight, Clock, AnimationMixer, AnimationAction,
} from 'three';

import Toastify from 'toastify-js';

import allCharacters from '../allCharacters';
import { loadFbx, loadFbxClone } from '../assetCache';

import 'flag-icons';

import { IallGameCharacters } from '../types';

export default class MainMenuScene extends Scene {
  private woodenCave = new Object3D();

  private delta = 0;

  private clock = new Clock();

  private animationMixer!: AnimationMixer;

  private dancingAnimation!: AnimationAction;

  private xbot = new Object3D();

  private jolleen = new Object3D();

  private peasantGirl = new Object3D();

  private xbotAnimation!: Object3D;

  private jolleenAnimation!: Object3D;

  private peasantGirlAnimation!: Object3D;

  private charactersContainer: Object3D[] = [];

  private animationsContainer: Object3D[] = [];

  private allGameCharacters: IallGameCharacters[] = [];

  private activeCharacter = new Object3D();

  private activeCharacterAnimation!: Object3D;

  private activeIndexNumber = 0;

  private highScoreEl: HTMLInputElement | null = null;

  private totalCoinsEl: HTMLInputElement | null = null;

  private usernameEl: HTMLInputElement | null = null;

  private authButtonEl: HTMLInputElement | null = null;

  private signOutButtonEl: HTMLInputElement | null = null;

  private greetingsEl: HTMLInputElement | null = null;

  private scoreBoardButtonEl: HTMLInputElement | null = null;

  private mainMenuButtonsEl: HTMLInputElement | null = null;

  private highScoreContainerEl: HTMLInputElement | null = null;

  private totalCoinsContainerEl: HTMLInputElement | null = null;

  private backupModalEl: HTMLInputElement | null = null;

  private autoSaveLoaderEl: HTMLInputElement | null = null;

  private overwriteOnlineBackupBtnEl: HTMLInputElement | null = null;

  private restoreOnlineBackupBtnEl: HTMLInputElement | null = null;

  private highScoreCache = 0;

  private totalCoinsCache = 0;

  private initDomRefs() {
    if (!this.highScoreEl) {
      this.highScoreEl = document.querySelector('.high-score') as HTMLInputElement | null;
    }
    if (!this.totalCoinsEl) {
      this.totalCoinsEl = document.querySelector('.total-coins') as HTMLInputElement | null;
    }
    if (!this.usernameEl) {
      this.usernameEl = document.querySelector('#username') as HTMLInputElement | null;
    }
    if (!this.authButtonEl) {
      this.authButtonEl = document.querySelector('.auth-button') as HTMLInputElement | null;
    }
    if (!this.signOutButtonEl) {
      this.signOutButtonEl = document.querySelector('#sign-out-button') as HTMLInputElement | null;
    }
    if (!this.greetingsEl) {
      this.greetingsEl = document.querySelector('#greetings') as HTMLInputElement | null;
    }
    if (!this.scoreBoardButtonEl) {
      this.scoreBoardButtonEl = document.querySelector('#score-board-button') as HTMLInputElement | null;
    }
    if (!this.mainMenuButtonsEl) {
      this.mainMenuButtonsEl = document.querySelector('#main-menu-buttons') as HTMLInputElement | null;
    }
    if (!this.highScoreContainerEl) {
      this.highScoreContainerEl = document.querySelector('.high-score-container') as HTMLInputElement | null;
    }
    if (!this.totalCoinsContainerEl) {
      this.totalCoinsContainerEl = document.querySelector('.total-coins-container') as HTMLInputElement | null;
    }
    if (!this.backupModalEl) {
      this.backupModalEl = document.querySelector('#backup-modal') as HTMLInputElement | null;
    }
    if (!this.autoSaveLoaderEl) {
      this.autoSaveLoaderEl = document.querySelector('.auto-save-loader') as HTMLInputElement | null;
    }
    if (!this.overwriteOnlineBackupBtnEl) {
      this.overwriteOnlineBackupBtnEl = document.querySelector('#overwrite-online-backup-btn') as HTMLInputElement | null;
    }
    if (!this.restoreOnlineBackupBtnEl) {
      this.restoreOnlineBackupBtnEl = document.querySelector('#restore-online-backup-btn') as HTMLInputElement | null;
    }
  }

  private syncLocalCaches() {
    this.highScoreCache = Number(localStorage.getItem('high-score') || 0);
    this.totalCoinsCache = Number(localStorage.getItem('total-coins') || 0);
  }

  private renderLocalStats() {
    if (this.highScoreEl) {
      this.highScoreEl.innerHTML = this.highScoreCache.toString();
    }
    if (this.totalCoinsEl) {
      this.totalCoinsEl.innerHTML = this.totalCoinsCache.toString();
    }
  }

  async load() {
    this.initDomRefs();
    this.woodenCave = await loadFbxClone('./assets/models/wooden-cave.fbx');
    this.woodenCave.position.set(0, 0, -500);
    this.woodenCave.scale.set(0.055, 0.055, 0.055);
    this.woodenCave.updateMatrixWorld(true);
    this.woodenCave.matrixAutoUpdate = false;
    this.add(this.woodenCave);

    (document.querySelector('.loading-percentage') as HTMLInputElement).innerHTML = '27%';
    (document.querySelector('#loading-bar') as HTMLProgressElement).value = 27;

    const ambient = new AmbientLight(0xFFFFFF, 2.5);
    this.add(ambient);

    const light = new DirectionalLight(0xFFFFFF, 2.5);

    light.position.set(0, 40, -10);
    this.add(light);

    if (!JSON.parse(localStorage.getItem('allGameCharacters')!)) {
      localStorage.setItem('allGameCharacters', JSON.stringify(allCharacters));
    }

    this.allGameCharacters = (JSON.parse(localStorage.getItem('allGameCharacters')!));

    this.xbot = await loadFbxClone(this.allGameCharacters[0].model);
    this.jolleen = await loadFbxClone(this.allGameCharacters[1].model);
    this.peasantGirl = await loadFbxClone(this.allGameCharacters[2].model);

    (document.querySelector('.loading-percentage') as HTMLInputElement).innerHTML = '32%';
    (document.querySelector('#loading-bar') as HTMLProgressElement).value = 32;

    this.xbotAnimation = await loadFbx(this.allGameCharacters[0].danceAnimation);

    (document.querySelector('.loading-percentage') as HTMLInputElement).innerHTML = '34%';
    (document.querySelector('#loading-bar') as HTMLProgressElement).value = 34;

    this.jolleenAnimation = await loadFbx(this.allGameCharacters[1].danceAnimation);

    (document.querySelector('.loading-percentage') as HTMLInputElement).innerHTML = '39%';
    (document.querySelector('#loading-bar') as HTMLProgressElement).value = 39;
    this.peasantGirlAnimation = await loadFbx(this.allGameCharacters[2].danceAnimation);

    (document.querySelector('.loading-percentage') as HTMLInputElement).innerHTML = '42%';
    (document.querySelector('#loading-bar') as HTMLProgressElement).value = 42;

    this.xbot.visible = false;
    this.jolleen.visible = false;
    this.peasantGirl.visible = false;

    this.charactersContainer.push(
      this.xbot,
      this.jolleen,
      this.peasantGirl,
    );
    this.animationsContainer.push(
      this.xbotAnimation,
      this.jolleenAnimation,
      this.peasantGirlAnimation,
    );

    this.add(this.xbot);
    this.add(this.jolleen);
    this.add(this.peasantGirl);

    this.hide();
  }

  private displayAboutModal() {
    (document.querySelector('#about-modal') as HTMLInputElement).style.display = 'block';
  }

  private hideAboutModal() {
    (document.querySelector('#about-modal') as HTMLInputElement).style.display = 'none';
  }

  private displaySignUpForm() {
    (document.querySelector('#sign-in-modal') as HTMLInputElement).style.display = 'none';
    (document.querySelector('#sign-up-modal') as HTMLInputElement).style.display = 'block';
  }

  private displaySignInForm() {
    (document.querySelector('#sign-up-modal') as HTMLInputElement).style.display = 'none';
    (document.querySelector('#sign-in-modal') as HTMLInputElement).style.display = 'block';
  }

  private restoreOnlineBackup(scores:number, coins:number, characters:string) {
    this.highScoreCache = Number(scores);
    this.totalCoinsCache = Number(coins);
    localStorage.setItem('high-score', this.highScoreCache.toString());
    localStorage.setItem('total-coins', this.totalCoinsCache.toString());
    localStorage.setItem('allGameCharacters', characters);
    this.allGameCharacters = (JSON.parse(localStorage.getItem('allGameCharacters')!));
    if (this.backupModalEl) {
      this.backupModalEl.style.display = 'none';
    }
    this.renderLocalStats();
  }

  private async overwriteOnlineBackup() {
    const scores = this.highScoreCache;
    const coins = this.totalCoinsCache;
    const characters = JSON.stringify(this.allGameCharacters);
    const token = localStorage.getItem('token');

    if (token) {
      try {
        if (this.overwriteOnlineBackupBtnEl) {
          this.overwriteOnlineBackupBtnEl.disabled = true;
        }
        if (this.restoreOnlineBackupBtnEl) {
          this.restoreOnlineBackupBtnEl.disabled = true;
        }
        if (this.autoSaveLoaderEl) {
          this.autoSaveLoaderEl.style.display = 'block';
        }
        const response = await fetch('/.netlify/functions/overwrite-game-data', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            authorization: token,
          },
          body: JSON.stringify({ scores, coins, characters }),
        });
        if (this.autoSaveLoaderEl) {
          this.autoSaveLoaderEl.style.display = 'none';
        }
        if (this.backupModalEl) {
          this.backupModalEl.style.display = 'none';
        }
        this.renderLocalStats();
        if (this.overwriteOnlineBackupBtnEl) {
          this.overwriteOnlineBackupBtnEl.disabled = false;
        }
        if (this.restoreOnlineBackupBtnEl) {
          this.restoreOnlineBackupBtnEl.disabled = false;
        }
        if (response.status === 401) {
          localStorage.removeItem('token');
          if (response.status === 401) {
            Toastify({
              text: 'Your session has expired. Please relogin',
              duration: 5000,
              close: true,
              gravity: 'bottom',
              position: 'center',
              stopOnFocus: true,
            }).showToast();
            if (this.overwriteOnlineBackupBtnEl) {
              this.overwriteOnlineBackupBtnEl.disabled = false;
            }
            if (this.restoreOnlineBackupBtnEl) {
              this.restoreOnlineBackupBtnEl.disabled = false;
            }
          }
        }
      } catch (error) {
        if (this.autoSaveLoaderEl) {
          this.autoSaveLoaderEl.style.display = 'none';
        }
        if (this.backupModalEl) {
          this.backupModalEl.style.display = 'none';
        }
        if (this.overwriteOnlineBackupBtnEl) {
          this.overwriteOnlineBackupBtnEl.disabled = false;
        }
        if (this.restoreOnlineBackupBtnEl) {
          this.restoreOnlineBackupBtnEl.disabled = false;
        }
      }
    }
  }

  private async signInUser() {
    const username = (document.getElementById('signin-username-text') as HTMLInputElement).value;
    const password = (document.getElementById('signin-password-text') as HTMLInputElement).value;
    const loginData = { username, password };

    try {
      (document.querySelector('#login-button') as HTMLInputElement).innerHTML = 'Logging you in...';
      (document.querySelector('#login-button') as HTMLInputElement).disabled = true;
      const response = await fetch('/.netlify/functions/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      const {
        token, message, scores, coins, characters,
      } = await response.json();
      (document.querySelector('#login-button') as HTMLInputElement).innerHTML = 'Login';
      (document.querySelector('#login-button') as HTMLInputElement).disabled = false;

      if (token) {
        localStorage.setItem('token', token);
        localStorage.setItem('username', username);
        this.closeSignInForm();
        this.loadLoginScreen();
        Toastify({
          text: `Welcome Back, ${username}`,
          duration: 4000,
          close: true,
          gravity: 'bottom',
          position: 'center',
          stopOnFocus: true,
        }).showToast();
        if (scores !== this.highScoreCache
        || coins !== this.totalCoinsCache
           || characters !== JSON.stringify(this.allGameCharacters)) {
          if (this.backupModalEl) {
            this.backupModalEl.style.display = 'block';
          }
        }
        if (this.restoreOnlineBackupBtnEl) {
          this.restoreOnlineBackupBtnEl.onclick = () => {
          this.restoreOnlineBackup(scores, coins, characters);
          };
        }
      } else {
        Toastify({
          text: `${message}`,
          duration: 4000,
          close: true,
          gravity: 'bottom',
          position: 'center',
          stopOnFocus: true,
        }).showToast();
      }
    } catch (error) {
      (document.querySelector('#login-button') as HTMLInputElement).innerHTML = 'Login';
      (document.querySelector('#login-button') as HTMLInputElement).disabled = false;

      Toastify({
        text: '❎❎❎ Unable to login, please try again',
        duration: 3000,
        close: true,
        gravity: 'bottom',
        position: 'center',
        stopOnFocus: true,
      }).showToast();
    }
  }

  async signUpUser() {
    const username = (document.getElementById('signup-username-text') as HTMLInputElement).value;
    const password = (document.getElementById('signup-password-text') as HTMLInputElement).value;
    const repeatPassword = (document.getElementById('signup-repeat-password-text') as HTMLInputElement).value;
    const country = (document.getElementById('country') as HTMLInputElement).value;
    const characters = JSON.stringify(this.allGameCharacters);
    const signUpData = {
      username, password, country, characters,
    };
    if (username.length < 4) {
      Toastify({
        text: '❎ Username is too short!',
        duration: 3000,
        close: true,
        gravity: 'bottom',
        position: 'center',
        stopOnFocus: true,
      }).showToast();
    } else if (password.length < 5) {
      Toastify({
        text: '❎ Password is too short!',
        duration: 3000,
        close: true,
        gravity: 'bottom',
        position: 'center',
        stopOnFocus: true,
      }).showToast();
    } else if (password !== repeatPassword) {
      Toastify({
        text: '❎ Password does not match!',
        duration: 3000,
        close: true,
        gravity: 'bottom',
        position: 'center',
        stopOnFocus: true,
      }).showToast();
    } else {
      try {
        (document.querySelector('#register-button') as HTMLInputElement).innerHTML = 'Signing you up...';
        (document.querySelector('#register-button') as HTMLInputElement).disabled = true;
        const response = await fetch('/.netlify/functions/signup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(signUpData),
        });
        const { token, message } = await response.json();
        (document.querySelector('#register-button') as HTMLInputElement).innerHTML = 'Register';
        (document.querySelector('#register-button') as HTMLInputElement).disabled = false;

        if (token) {
          localStorage.setItem('token', token);
          localStorage.setItem('username', username);
          this.closeSignUpForm();
          this.loadLoginScreen();
          Toastify({
            text: 'Registration Successful!',
            duration: 4000,
            close: true,
            gravity: 'bottom',
            position: 'center',
            stopOnFocus: true,
          }).showToast();
        } else {
          Toastify({
            text: `${message}`,
            duration: 4000,
            close: true,
            gravity: 'bottom',
            position: 'center',
            stopOnFocus: true,
          }).showToast();
        }
      } catch (error) {
        Toastify({
          text: '❎❎❎Unable to sign you up, please try again.',
          duration: 3000,
          close: true,
          gravity: 'bottom',
          position: 'center',
          stopOnFocus: true,
        }).showToast();
        (document.querySelector('#register-button') as HTMLInputElement).innerHTML = 'Signing you up...';
        (document.querySelector('#register-button') as HTMLInputElement).disabled = false;
      }
    }
  }

  private closeSignUpForm() {
    (document.querySelector('#sign-up-modal') as HTMLInputElement).style.display = 'none';
  }

  private closeSignInForm = () => {
    (document.querySelector('#sign-in-modal') as HTMLInputElement).style.display = 'none';
  };

  private loadLoginScreen() {
    if (this.signOutButtonEl) {
      this.signOutButtonEl.style.display = 'block';
    }
    if (this.greetingsEl) {
      this.greetingsEl.style.display = 'block';
    }
    if (this.authButtonEl) {
      this.authButtonEl.style.display = 'none';
    }
    if (this.usernameEl) {
      this.usernameEl.innerHTML = localStorage.getItem('username')!;
    }
  }

  private loadLogoutScreen() {
    if (this.signOutButtonEl) {
      this.signOutButtonEl.style.display = 'none';
    }
    if (this.greetingsEl) {
      this.greetingsEl.style.display = 'none';
    }
    if (this.authButtonEl) {
      this.authButtonEl.style.display = 'block';
    }
  }

  private async fetchHighScores() {
    const highScoresModal = document.querySelector('#high-scores-modal') as HTMLInputElement;
    const rankTable = document.getElementById('rank-table') as HTMLInputElement;
    const loader = document.getElementById('highscores-loader') as HTMLInputElement;
    const scoreBoardButton = document.querySelector('#score-board-button') as HTMLInputElement;

    highScoresModal.style.display = 'block';
    loader.style.display = 'flex';
    rankTable.style.display = 'none';
    scoreBoardButton.disabled = true;

    try {
      const response = await fetch('/.netlify/functions/highscores');
      if (!response.ok) {
        throw new Error('Unable to fetch highscores');
      }

      const { highscores } = await response.json();
      let tableHead = '<tr><th>Rank</th><th>Username</th><th>Scores</th><th>Country</th></tr>';

      (highscores || []).forEach((player: {
        username: string; scores: string; country: string;
      }, index: number) => {
        tableHead += `<tr>
            <td>${index + 1} </td>
            <td>${player.username}</td>        
            <td>${player.scores}</td>        
            <td><span class='fi fi-${player.country.toLowerCase()}'></span></td>        
        </tr>`;
      });

      rankTable.innerHTML = tableHead;
    } catch (error) {
      rankTable.innerHTML = `<tr><th>Rank</th><th>Username</th><th>Scores</th><th>Country</th></tr>
      <tr><td colspan="4">Unable to load scores. Please try again.</td></tr>`;
      Toastify({
        text: 'Unable to load high scores, please try again.',
        duration: 3500,
        close: true,
        gravity: 'bottom',
        position: 'center',
        stopOnFocus: true,
      }).showToast();
    } finally {
      loader.style.display = 'none';
      rankTable.style.display = 'table';
      scoreBoardButton.disabled = false;
    }
  }

  private closeHighScoreModal() {
    (document.querySelector('#high-scores-modal') as HTMLInputElement).style.display = 'none';
  }

  private logoutUser() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');

    this.loadLogoutScreen();
  }

  initialize() {
    this.initDomRefs();
    this.syncLocalCaches();
    this.renderLocalStats();

    if (this.authButtonEl) {
      this.authButtonEl.style.display = 'block';
    }

    if (this.overwriteOnlineBackupBtnEl) {
      this.overwriteOnlineBackupBtnEl.onclick = () => {
        this.overwriteOnlineBackup();
      };
    }

    const token = localStorage.getItem('token');
    if (token) {
      this.loadLoginScreen();
      if (this.scoreBoardButtonEl) {
        this.scoreBoardButtonEl.style.display = 'none';
      }
    }

    if (this.mainMenuButtonsEl) {
      this.mainMenuButtonsEl.style.display = 'block';
    }
    if (this.highScoreContainerEl) {
      this.highScoreContainerEl.style.display = 'block';
    }
    if (this.totalCoinsContainerEl) {
      this.totalCoinsContainerEl.style.display = 'block';
    }

    if (this.authButtonEl) {
      this.authButtonEl.onclick = () => {
        this.displaySignUpForm();
      };
    }

    const aboutButton = document.querySelector('#about-button') as HTMLButtonElement | null;
    if (aboutButton) {
      aboutButton.onclick = () => {
        this.displayAboutModal();
      };
    }

    const closeAboutButton = document.querySelector('#close-about-btn') as HTMLButtonElement | null;
    if (closeAboutButton) {
      closeAboutButton.onclick = () => {
        this.hideAboutModal();
      };
    }

    if (!this.visible) {
      this.visible = true;
    }

    if (!this.clock.running) {
      this.clock.start();
    }
    if (this.scoreBoardButtonEl) {
      this.scoreBoardButtonEl.style.display = 'block';
    }
    this.allGameCharacters = (JSON.parse(localStorage.getItem('allGameCharacters')!));

    this.activeIndexNumber = this.allGameCharacters
      .findIndex((character) => character.isActive === true);

    this.activeCharacter = this.charactersContainer[this.activeIndexNumber];
    this.activeCharacterAnimation = this.animationsContainer[this.activeIndexNumber];
    this.activeCharacter.scale.set(0.1, 0.1, 0.1);
    this.activeCharacter.position.set(0, -35, -110);
    this.activeCharacter.visible = true;
    this.animationMixer = new AnimationMixer(this.activeCharacter);
    this.dancingAnimation = this.animationMixer
      .clipAction(this.activeCharacterAnimation.animations[0]);
    this.dancingAnimation.play();

    (document.querySelector('#close-signup-form') as HTMLInputElement).onclick = () => {
      this.closeSignUpForm();
    };
    (document.querySelector('#close-signin-form') as HTMLInputElement).onclick = () => {
      this.closeSignInForm();
    };
    if (this.signOutButtonEl) {
      this.signOutButtonEl.onclick = () => {
        this.logoutUser();
      };
    }
    (document.querySelector('#sign-in-button') as HTMLInputElement).onclick = () => {
      this.displaySignInForm();
    };
    (document.querySelector('#sign-up-button') as HTMLInputElement).onclick = () => {
      this.displaySignUpForm();
    };
    if (this.scoreBoardButtonEl) {
      this.scoreBoardButtonEl.onclick = () => {
        this.fetchHighScores();
      };
    }
    (document.querySelector('#close-highscores-modal') as HTMLInputElement).onclick = () => {
      this.closeHighScoreModal();
    };
    (document.querySelector('#register-button') as HTMLInputElement).onclick = () => {
      this.signUpUser();
    };
    (document.querySelector('#login-button') as HTMLInputElement).onclick = () => {
      this.signInUser();
    };
  }

  update() {
    if (this.animationMixer) {
      this.delta = this.clock.getDelta();
      this.animationMixer.update(this.delta);
    }
  }

  hide() {
    this.visible = false;
    this.clock.stop();
    if (this.mainMenuButtonsEl) {
      this.mainMenuButtonsEl.style.display = 'none';
    }
    if (this.highScoreContainerEl) {
      this.highScoreContainerEl.style.display = 'none';
    }
    if (this.totalCoinsContainerEl) {
      this.totalCoinsContainerEl.style.display = 'none';
    }
    this.activeCharacter.visible = false;
    if (this.authButtonEl) {
      this.authButtonEl.style.display = 'none';
    }
    if (this.scoreBoardButtonEl) {
      this.scoreBoardButtonEl.style.display = 'none';
    }
    if (this.signOutButtonEl) {
      this.signOutButtonEl.style.display = 'none';
    }
    if (this.greetingsEl) {
      this.greetingsEl.style.display = 'none';
    }
  }
}
