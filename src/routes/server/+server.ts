import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = (c) => {
    // console.log(c)

    console.log(c.cookies.getAll())

	return new Response("get");
};

export const POST: RequestHandler = (c) => {
    // console.log(c)
    console.log(c.cookies.getAll())
	return new Response("post");
};