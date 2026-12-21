device.lost.then((info) => {
  console.warn('dispositivo perdido:', info.reason, info.message);
  if (info.reason !== 'destroyed') {
    programarRearranque();
  }
});
