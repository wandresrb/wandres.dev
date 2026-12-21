import { ACTION_QUERY_PARAMS } from 'astro:actions';

const url = new URL(context.request.url);
url.searchParams.delete(ACTION_QUERY_PARAMS.actionName);
url.searchParams.delete(ACTION_QUERY_PARAMS.actionPayload);
