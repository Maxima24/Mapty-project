'use strict';

// prettier-ignore

//////////////////////////////////////////////////////
///////////////application data-Management
class workout {
  date = new Date();

  id = (Date.now() + '').slice(-10);
  constructor(coords, distance, duration) {
    this.coords = coords; //// an array in format[lat,lng]
    this.distance = distance;
    this.duration = duration;
  }
  _setDescription(){
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    this.description= `${this.type[0].toUpperCase()}${this.type.slice(1)} on ${ months[this.date.getMonth()]} ${this.date.getDate()}`

  }
}
///////runnning a subclass of workout
class running extends workout {
  type = 'running';
  constructor(coords, distance, duration, cadence) {
    super(coords, distance, duration);
    this.cadence = cadence;
    this.calcPace();
    this._setDescription();
  }m
  ////functions for running
  calcPace() {
    this.pace = this.duration / this.distance; //in min/km
  }
}
///cycling a subclass of workout
class cycling extends workout {
  type = 'cycling';
  constructor(coords, distance, duration, elevationGain) {
    super(coords, distance, duration);
    this.elevationGain = elevationGain;
    this.calcSpeed();
    this._setDescription();
  }
  ///////functions for cycling
  calcSpeed() {
    this.speed = this.distance / (this.duration / 60);
  }
}
const Running = new running(15, 34, 45, 567);
const Cycling = new cycling(20, 32, 35, 566);
console.log(Running, Cycling);
//////////////////////////////////////////////////////
//////////////////////////////Application Architecture
const form = document.querySelector('.form');
const containerWorkouts = document.querySelector('.workouts');
const inputType = document.querySelector('.form__input--type');
const inputDistance = document.querySelector('.form__input--distance');
const inputDuration = document.querySelector('.form__input--duration');
const inputCadence = document.querySelector('.form__input--cadence');
const inputElevation = document.querySelector('.form__input--elevation');
let map, mapEvent;
class App {
  #map;
  #mapEvent;
  #workout = [];
  #MapZoomLevel=13;
  constructor() {
    this._getPosition();
    // Get data from storage
    this._getDataFromStorage()
    form.addEventListener('submit', this._newWorkout.bind(this));

    inputType.addEventListener('change', this._toggleElevationField);
    containerWorkouts.addEventListener('click',this._moveTOPopup.bind(this))
  }
  _getPosition() {
    navigator.geolocation.getCurrentPosition(
      this._loadMap.bind(this),
      function () {
        alert('could not get your location');
      }
    );
  }

  _loadMap(position) {
    const { latitude } = position.coords;
    const { longitude } = position.coords;
    const coords = [latitude, longitude];
    console.log(`https://www.google.com/maps/@${latitude},${longitude}`);
    this.#map = L.map('map').setView(coords, this.#MapZoomLevel);

    L.tileLayer('https://tile.openstreetmap.fr/hot//{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this.#map);
    this.#map.on('click', this._showForm.bind(this));
    
    this.#workout.forEach(work=> this._renderWorkoutMarker(work)  )


  }
  _showForm(mapE) {
    this.#mapEvent = mapE;
    form.classList.remove('hidden');
    inputDistance.focus();
    console.log(this.#mapEvent)
  }
  _toggleElevationField() {
    inputElevation.closest('.form__row').classList.toggle('form__row--hidden');
    inputCadence.closest('.form__row').classList.toggle('form__row--hidden');
  }
  _newWorkout(e) {
    e.preventDefault();
    const validInput = (...inputs) => inputs.every(inp => Number.isFinite(inp));
    const posInput = (...inputs) => inputs.every(inp => inp > 0);
    const type = inputType.value;
    const distance = +inputDistance.value;
    const duration = +inputDuration.value;
    const { lat, lng } = this.#mapEvent.latlng;
    let workout;
    //check if data is valid
    //if workout running create running object
    if (type === 'running') {
      const cadence = +inputCadence.value;

      if (
        !validInput(distance, duration, cadence) ||
        !posInput(distance, duration, cadence)
      )
        return alert('input  runnnig motherfucker');
      workout = new running([lat, lng], distance, duration, cadence);
    }

    //if workout cycling create cycling object
    if (type === 'cycling') {
      const elevation = +inputElevation.value;
      if (
        !validInput(distance, duration, elevation) ||
        !posInput(distance, duration)
      )
        return alert('input motherfucker');
      workout = new cycling([lat, lng], distance, duration, elevation);
    }

    //add new object to workout array

    inputDistance.value =
      inputDuration.value =
      inputElevation.value =
      inputCadence.value =
        '';
    this.#workout.push(workout);
    this._renderWorkoutMarker(workout);
    console.log(workout);
    this._renderForm(workout);
    this._localStorage()
  }
  _renderWorkoutMarker(workout) {
    L.marker(workout.coords)
      .addTo(this.#map)
      .bindPopup(
        L.popup({
          maxWidth: 250,
          minwidth: 100,
          autoClose: false,
          closeOnClick: false,
          className: `${workout.type}-popup`,
        })
      )
      .setPopupContent(`${workout.description}`)
      .openPopup();
  }
  _renderForm(workout) {
    let html = `
 <li class="workout workout--${workout.type}" data-id="${workout.id}">
 <h2 class="workout__title">${workout.description}</h2>
 <div class="workout__details">
   <span class="workout__icon">${
     workout.type === 'running' ? '🏃' : '🚴'
   }</span>
   <span class="workout__value">${workout.distance}</span>
   <span class="workout__unit">km</span>
 </div>
 <div class="workout__details">
   <span class="workout__icon">⏱</span>
   <span class="workout__value">${workout.duration}</span>
   <span class="workout__unit">min</span>
 </div>
 `;
    if (workout.type === 'running') {
      html+= `  
      <div class="workout__details">
             <span class="workout__icon">⚡️</span>
             <span class="workout__value">${workout.pace.toFixed(1)}</span>
             <span class="workout__unit">min/km</span>
     </div>
     <div class="workout__details">
            <span class="workout__icon">🦶🏼</span>
            <span class="workout__value">${workout.cadence}</span>
            <span class="workout__unit">spm</span>
    </div>
</li>
`;
    }
    if (workout.type === 'cycling') {
      html += `
        <div class="workout__details">
            <span class="workout__icon">⚡️</span>
            <span class="workout__value">${workout.speed.toFixed(1)}</span>
            <span class="workout__unit">km/h</span>
        </div>
        <div class="workout__details">
            <span class="workout__icon">⛰</span>
            <span class="workout__value">${workout.elevationGain}</span>
            <span class="workout__unit">m</span>
        </div>
    </li> 
    `;
    }
    form.insertAdjacentHTML("afterend",html)
  }
  _moveTOPopup(e){
    const workoutEL=e.target.closest('.workout')
    console.log(workoutEL)
    if(!workoutEL) return;
    const workout= this.#workout.find(work=>work.id===workoutEL.dataset.id)
    console.log(workout)
    this.#map.setView(workout.coords,this.#MapZoomLevel,{
        animate:true,
        pan:{
            duration:1
        }   
    })
  }
  _localStorage(){
    localStorage.setItem('workout', JSON.stringify(this.#workout))
  }
  _getDataFromStorage(){
    const data= JSON.parse(localStorage.getItem('workout'))
    if(!data) return;

    this.#workout=data
    this.#workout.forEach(movs=>this._renderForm(movs))
  }
}

const newApp = new App();

