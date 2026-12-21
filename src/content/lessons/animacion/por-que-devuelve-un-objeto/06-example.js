el.animate({ opacity: [0, 1], transform: ['none', 'scale(2)', 'scale(1)'] }, 600)
  .effect.getKeyframes();
// [ {offset: 0,   opacity: '0', transform: 'none',     computedOffset: 0,   easing: 'linear', composite: 'auto'},
//   {offset: null,               transform: 'scale(2)', computedOffset: 0.5, easing: 'linear', composite: 'auto'},
//   {offset: 1,   opacity: '1', transform: 'scale(1)', computedOffset: 1,   easing: 'linear', composite: 'auto'} ]
