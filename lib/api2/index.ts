import express from 'express';
import ddata from '../data/endpoints';
import notificationsV2 from './notifications-v2';
import summary from './summary';

function create (env, ctx, apiv1) {
  const app = express( );

    app.use('/', apiv1);
    app.use('/properties', ctx.properties);
    app.use('/authorization', ctx.authorization.endpoints);
    app.use('/ddata', ddata);
    app.use('/notifications', notificationsV2);
    app.use('/summary', summary);
    
  return app;
}

export default create;
