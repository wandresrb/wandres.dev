monitorEvents($0, 'click');
monitorEvents($0, ['focus', 'blur', 'input']);
monitorEvents(window, 'resize');
unmonitorEvents($0);          // quita todos los del elemento
unmonitorEvents($0, 'click'); // quita solo ese tipo
