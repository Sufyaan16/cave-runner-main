import {
  Scene, DirectionalLight, AmbientLight, Object3D, AnimationMixer, AnimationAction, Clock,
} from 'three';

import { loadFbx, loadFbxClone } from '../assetCache';

import Toastify from 'toastify-js';

import allCharacters from '../allCharacters';

import { IallGameCharacters } from '../types';

export default class CharacterSelectionScene extends Scene {
  private woodenCave = new Object3D();

  private allGameCharacters: IallGameCharacters[] = [];

  private animationMixer!: AnimationMixer;

  private dancingAnimation!: AnimationAction;

  private delta = 0;

  private clock = new Clock();

  private xbot = new Object3D();

  private jolleen = new Object3D();

  private peasantGirl = new Object3D();

  private xbotAnimation!: Object3D;

  private jolleenAnimation!: Object3D;

  private peasantGirlAnimation!: Object3D;

  private charactersContainer: Object3D[] = [];

  private animationsContainer: Object3D[] = [];

  private activeCharacter = new Object3D();

  private activeCharacterAnimation!: Object3D;

  private activeIndexNumber = 0;

  private totalCoinsContainerEl: HTMLInputElement | null = null;

  private characterSelectionContainerEl: HTMLInputElement | null = null;

  private homeMenuEl: HTMLInputElement | null = null;

  private pauseButtonEl: HTMLInputElement | null = null;

  private characterNameEl: HTMLInputElement | null = null;

  private selectCharacterBtnEl: HTMLInputElement | null = null;

  private characterPriceBtnEl: HTMLInputElement | null = null;

  private characterPriceTextEl: HTMLInputElement | null = null;

  private selectButtonTextEl: HTMLInputElement | null = null;

  private totalCoinsValueEl: HTMLInputElement | null = null;

  private autoSaveLoaderEl: HTMLInputElement | null = null;

  private lastUiKey = '';

  private totalCoinsCache = 0;

  private initDomRefs() {
    if (!this.totalCoinsContainerEl) {
      this.totalCoinsContainerEl = document.querySelector('.total-coins-container') as HTMLInputElement | null;
    }
    if (!this.characterSelectionContainerEl) {
      this.characterSelectionContainerEl = document.querySelector('#character-selection-container') as HTMLInputElement | null;
    }
    if (!this.homeMenuEl) {
      this.homeMenuEl = document.querySelector('.home-menu') as HTMLInputElement | null;
    }
    if (!this.pauseButtonEl) {
      this.pauseButtonEl = document.querySelector('.pause-button') as HTMLInputElement | null;
    }
    if (!this.characterNameEl) {
      this.characterNameEl = document.querySelector('.character-name') as HTMLInputElement | null;
    }
    if (!this.selectCharacterBtnEl) {
      this.selectCharacterBtnEl = document.getElementById('select-character-btn') as HTMLInputElement | null;
    }
    if (!this.characterPriceBtnEl) {
      this.characterPriceBtnEl = document.getElementById('character-price-button') as HTMLInputElement | null;
    }
    if (!this.characterPriceTextEl) {
      this.characterPriceTextEl = document.getElementById('character-price-text') as HTMLInputElement | null;
    }
    if (!this.selectButtonTextEl) {
      this.selectButtonTextEl = document.getElementById('select-button-text') as HTMLInputElement | null;
    }
    if (!this.totalCoinsValueEl) {
      this.totalCoinsValueEl = document.querySelector('.total-coins') as HTMLInputElement | null;
    }
    if (!this.autoSaveLoaderEl) {
      this.autoSaveLoaderEl = document.querySelector('.auto-save-loader') as HTMLInputElement | null;
    }
  }

  private updateCharacterUi() {
    const current = this.allGameCharacters[this.activeIndexNumber];
    if (!current) {
      return;
    }

    const nextUiKey = [
      this.activeIndexNumber,
      current.isLocked,
      current.isActive,
      current.name,
      current.price,
    ].join('|');

    if (this.lastUiKey === nextUiKey) {
      return;
    }

    this.lastUiKey = nextUiKey;

    if (this.characterNameEl) {
      this.characterNameEl.innerHTML = current.name;
    }

    if (current.isLocked) {
      if (this.selectCharacterBtnEl) {
        this.selectCharacterBtnEl.style.display = 'none';
      }
      if (this.characterPriceBtnEl) {
        this.characterPriceBtnEl.style.display = 'block';
      }
      if (this.characterPriceTextEl) {
        this.characterPriceTextEl.innerHTML = `${current.price}`;
      }
      return;
    }

    if (this.selectCharacterBtnEl) {
      this.selectCharacterBtnEl.style.display = 'block';
    }
    if (this.characterPriceBtnEl) {
      this.characterPriceBtnEl.style.display = 'none';
    }

    if (this.selectButtonTextEl) {
      this.selectButtonTextEl.innerHTML = current.isActive ? 'Selected' : 'Select';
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

    (document.querySelector('.loading-percentage') as HTMLInputElement).innerHTML = '50%';
    (document.querySelector('#loading-bar') as HTMLProgressElement).value = 50;

    const ambient = new AmbientLight(0xFFFFFF, 2.5);
    this.add(ambient);

    const light = new DirectionalLight(0xFFFFFF, 2.5);

    light.position.set(0, 40, -10);
    this.add(light);

    if (!JSON.parse(localStorage.getItem('allGameCharacters') !)) {
      localStorage.setItem('allGameCharacters', JSON.stringify(allCharacters));
    }

    this.allGameCharacters = (JSON.parse(localStorage.getItem('allGameCharacters') !));

    this.xbot = await loadFbxClone(this.allGameCharacters[0].model);
    (document.querySelector('.loading-percentage') as HTMLInputElement).innerHTML = '60%';
    (document.querySelector('#loading-bar') as HTMLProgressElement).value = 60;

    this.jolleen = await loadFbxClone(this.allGameCharacters[1].model);

    (document.querySelector('.loading-percentage') as HTMLInputElement).innerHTML = '70%';
    (document.querySelector('#loading-bar') as HTMLProgressElement).value = 70;

    this.peasantGirl = await loadFbxClone(this.allGameCharacters[2].model);

    (document.querySelector('.loading-percentage') as HTMLInputElement).innerHTML = '80%';
    (document.querySelector('#loading-bar') as HTMLProgressElement).value = 80;

    this.xbotAnimation = await loadFbx(this.allGameCharacters[0].danceAnimation);

    (document.querySelector('.loading-percentage') as HTMLInputElement).innerHTML = '90%';
    (document.querySelector('#loading-bar') as HTMLProgressElement).value = 90;
    this.jolleenAnimation = await loadFbx(this.allGameCharacters[1]
      .danceAnimation);

    (document.querySelector('.loading-percentage') as HTMLInputElement).innerHTML = '100%';
    (document.querySelector('#loading-bar') as HTMLProgressElement).value = 100;

    this.peasantGirlAnimation = await loadFbx(this.allGameCharacters[2]
      .danceAnimation);

    this.xbot.visible = false;
    this.jolleen.visible = false;
    this.peasantGirl.visible = false;

    this.add(this.xbot);
    this.add(this.jolleen);
    this.add(this.peasantGirl);

    this.charactersContainer.push(this.xbot, this.jolleen, this.peasantGirl);
    this.animationsContainer.push(
      this.xbotAnimation,
      this.jolleenAnimation,
      this.peasantGirlAnimation,
    );

    this.hide();
  }

  private nextCharacter() {
    if (this.activeIndexNumber + 1 !== this.allGameCharacters.length) {
      this.activeCharacter.visible = false;
      this.activeIndexNumber += 1;
      this.activeCharacter = this.charactersContainer[this.activeIndexNumber];
      this.activeCharacterAnimation = this.animationsContainer[this.activeIndexNumber];
      this.activeCharacter.scale.set(0.1, 0.1, 0.1);
      this.activeCharacter.position.set(0, -35, -110);
      this.activeCharacter.visible = true;
      this.animationMixer = new AnimationMixer(this.activeCharacter);
      this.dancingAnimation = this.animationMixer
        .clipAction(this.activeCharacterAnimation.animations[0]);
      this.dancingAnimation.play();
    }
  }

  private prevCharacter() {
    if (this.activeIndexNumber !== 0) {
      this.activeCharacter.visible = false;
      this.activeIndexNumber -= 1;
      this.activeCharacter = this.charactersContainer[this.activeIndexNumber];
      this.activeCharacterAnimation = this.animationsContainer[this.activeIndexNumber];
      this.activeCharacter.scale.set(0.1, 0.1, 0.1);
      this.activeCharacter.position.set(0, -35, -110);
      this.activeCharacter.visible = true;
      this.animationMixer = new AnimationMixer(this.activeCharacter);
      this.dancingAnimation = this.animationMixer
        .clipAction(this.activeCharacterAnimation.animations[0]);
      this.dancingAnimation.play();
    }
  }

  async activateCharacter() {
    const updatedPlayerData = this.allGameCharacters.map((playerInfo, index: number) => {
      if (this.activeIndexNumber === index) {
        return {
          ...playerInfo, isActive: true, price: 0, isLocked: false,
        };
      }
      return { ...playerInfo, isActive: false };
    });
    localStorage.setItem('allGameCharacters', JSON.stringify(updatedPlayerData));
    this.allGameCharacters = updatedPlayerData;

    const token = localStorage.getItem('token');
    if (token) {
      try {
        if (this.autoSaveLoaderEl) {
          this.autoSaveLoaderEl.style.display = 'block';
        }
        const response = await fetch('/.netlify/functions/save-characters-and-coins', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            authorization: token,
          },
          body: JSON.stringify({ characters: JSON.stringify(updatedPlayerData), coins: this.totalCoinsCache }),
        });
        if (this.autoSaveLoaderEl) {
          this.autoSaveLoaderEl.style.display = 'none';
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
          }
        }
      } catch (error) {
        if (this.autoSaveLoaderEl) {
          this.autoSaveLoaderEl.style.display = 'none';
        }
      }
    }
    this.updateCharacterUi();
  }

  purchaseCharacter() {
    if (this.totalCoinsCache >= this.allGameCharacters[this.activeIndexNumber].price) {
      const remainingCoins = this.totalCoinsCache - Number(this.allGameCharacters[this.activeIndexNumber]
        .price);
      this.totalCoinsCache = remainingCoins;
      localStorage.setItem('total-coins', this.totalCoinsCache.toString());
      this.activateCharacter();
      if (this.totalCoinsValueEl) {
        this.totalCoinsValueEl.innerHTML = `${remainingCoins}`;
      }
    }
  }

  initialize() {
    this.initDomRefs();
    this.totalCoinsCache = Number(localStorage.getItem('total-coins') || 0);
    this.allGameCharacters = (JSON.parse(localStorage.getItem('allGameCharacters')!));
    this.lastUiKey = '';
    this.activeCharacter = this.charactersContainer[this.activeIndexNumber];
    this.activeCharacterAnimation = this.animationsContainer[this.activeIndexNumber];
    this.activeCharacter.scale.set(0.1, 0.1, 0.1);
    this.activeCharacter.position.set(0, -35, -110);
    this.activeCharacter.visible = true;
    this.animationMixer = new AnimationMixer(this.activeCharacter);
    this.dancingAnimation = this.animationMixer
      .clipAction(this.activeCharacterAnimation.animations[0]);
    this.dancingAnimation.play();

    (document.getElementById('next-btn') as HTMLInputElement).onclick = () => {
      this.nextCharacter();
    };

    (document.getElementById('prev-btn') as HTMLInputElement).onclick = () => {
      this.prevCharacter();
    };

    (document.getElementById('character-price-button') as HTMLInputElement).onclick = () => {
      this.purchaseCharacter();
    };

    (document.getElementById('select-character-btn') as HTMLInputElement).onclick = () => {
      this.activateCharacter();
    };

    if (this.totalCoinsContainerEl) {
      this.totalCoinsContainerEl.style.display = 'block';
    }
    if (this.characterSelectionContainerEl) {
      this.characterSelectionContainerEl.style.display = 'block';
    }
    if (this.homeMenuEl) {
      this.homeMenuEl.style.display = 'block';
    }
    if (this.totalCoinsValueEl) {
      this.totalCoinsValueEl.innerHTML = `${this.totalCoinsCache}`;
    }

    if (!this.visible) {
      this.visible = true;
    }

    if (!this.clock.running) {
      this.clock.start();
    }
  }

  update() {
    if (this.animationMixer) {
      this.delta = this.clock.getDelta();
      this.animationMixer.update(this.delta);
    }

    if (this.homeMenuEl) {
      this.homeMenuEl.style.display = 'block';
    }
    if (this.pauseButtonEl) {
      this.pauseButtonEl.style.display = 'none';
    }
    if (this.characterSelectionContainerEl) {
      this.characterSelectionContainerEl.style.display = 'block';
    }

    this.updateCharacterUi();
  }

  hide() {
    this.visible = false;
    if (this.characterSelectionContainerEl) {
      this.characterSelectionContainerEl.style.display = 'none';
    }
    if (this.homeMenuEl) {
      this.homeMenuEl.style.display = 'none';
    }
    if (this.totalCoinsContainerEl) {
      this.totalCoinsContainerEl.style.display = 'none';
    }
    this.clock.stop();
  }
}
