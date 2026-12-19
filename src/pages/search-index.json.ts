import type { APIRoute } from 'astro';
import { characterMeta, joinRu, KIND_TEXT, ROLE_TEXT } from '../lib/content';
import { getBooks, getCharacters, getNews, getPeopleList, getPlans, getShoots, getStories } from '../lib/data';
import { routes } from '../lib/paths';
import { makeRecord, type SearchRecord } from '../lib/search';

export const GET = (async () => {
  const [books, characters, stories, plans, shoots, people, news] = await Promise.all([
    getBooks(), getCharacters(), getStories(), getPlans(), getShoots(), getPeopleList(), getNews(),
  ]);
  const bookTitle = new Map(books.map((b) => [b.id, b.data.title]));
  const characterName = new Map(characters.map((c) => [c.id, c.data.name]));
  const personName = new Map(people.map((p) => [p.id, p.data.name]));

  const records: SearchRecord[] = [
    ...books.map((b) => makeRecord('book', b.data.title, KIND_TEXT[b.data.kind], routes.book(b.id))),
    ...characters.map((c) =>
      makeRecord('character', c.data.name, [bookTitle.get(c.data.book.id), characterMeta(c.data)].filter(Boolean).join(' · '), routes.character(c.id)),
    ),
    ...stories.map((s) => makeRecord('story', s.data.title, 'Рассказ', `${routes.stories()}#${s.id}`)),
    ...plans.map((p) =>
      p.data.group === 'story'
        ? makeRecord('story', p.data.title, 'В планах', `${routes.stories()}#planned`)
        : makeRecord('book', p.data.title, 'В планах', `${routes.books()}#plans`),
    ),
    ...shoots.map((s) => {
      const cosplayers = joinRu(s.data.cosplayers.map((c) => personName.get(c.id) ?? c.id));
      return makeRecord(
        'cosplay',
        s.data.title,
        cosplayers ? `Фотосет · ${cosplayers}` : 'Фотосет',
        routes.shoot(s.id),
        s.data.characters.map((c) => characterName.get(c.id) ?? ''),
      );
    }),
    ...people.map((p) => makeRecord('person', p.data.name, joinRu(p.data.roles.map((r) => ROLE_TEXT[r])), routes.person(p.id))),
    ...news.map((n) => makeRecord('news', n.data.title, 'Новость', `${routes.news()}#${n.id}`)),
  ];

  return new Response(JSON.stringify(records), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}) satisfies APIRoute;
