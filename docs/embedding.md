# In a blog post

[“We” in many languages](../embed/index.html) is a small page for a frame in a blog post. It says the pronouns for “we” in every language of the [vocal tract page](text.md), and shows the tract while it does.

Paste this where the post allows HTML:

```html
<iframe src="https://dance.cormacleague.com/embed/" title="Hear “we” in many languages, from a model of the vocal tract" loading="lazy" style="display:block;width:100%;height:640px;border:0"></iframe>
```

The address must begin with `https`. A blog on `https` cannot show a page from `http`. In the repository's **Settings → Pages**, turn on **Enforce HTTPS**.

| Add to the address | To |
| --- | --- |
| `?by=2027-01-01` | Keep the languages that were here at the end of that day, and say so at the bottom. Later ones are left out, and the voices and fixes of today still reach it. The earliest day is 1 January 2027, with 52 languages |
| `?lang=mi` | Open on a language, by its code on the vocal tract page |
| `?pick=list` | Open on the list of languages instead of the globe. A switch on the page changes between them |
| `?voice=pavane` | Start with PAVANE instead of Pink Trombone |
| `?theme=dark` | Match the blog: `default`, `aqua`, `warm`, `sage`, `earth`, `dark`, `contrast`, or `contrast-dark`. The theme that a reader chose on this site is not used |

Join two with `&`, as in `?lang=mi&theme=dark`. The page fills its frame at any width from 320 pixels. Another height works too, from about 600 pixels, because only the list scrolls. Over the globe, the wheel and a finger that moves up or down still scroll the post. A finger that moves sideways turns the globe. Nothing plays until the reader taps.

The voice is Pink Trombone, because it is the fastest. A switch at the bottom changes to PAVANE, which is in development, and says the word again. Her model is fetched only then. We timed all 72 words on one computer on 1 January 2027, from the choice to the sound: about 0.2 seconds, and about 0.6 with PAVANE, or 1 for the longest words. We have not timed a phone.

## The words

They are in `embed/words.js`, one line for each language, with their IPA. So a reader does not have to load a dictionary. `tests/embed.cjs` fails when a language of the vocal tract page has no word here, or when its rules or dictionary give another IPA. A language added after 1 January 2027 needs its day there too, as in `added:'2027-02-03'`.

- Sixteen languages have more than one form here, and a bubble says how they differ, with a source. The notes for French and Yoruba have no source yet.
- We chose the forms. Japanese and Thai have more than we list. Estonian has a long form, *meie*, which our rules can read in two ways, so only *me* is here.
- For K’iche’, *öj* is the form of Chichicastenango ([Wood 2020](https://elizabethawood.github.io/files/Wood2020.pdf)). With a tense vowel, *oj* means “avocado.” Some other towns say *uj*.
- Mohawk *ì:’i* is just first person: “I,” “me,” “my,” “we,” “us,” “our.” It does not tell number, or whether you are included, and it has a falling accent ([Mithun 2017](https://escholarship.org/uc/item/4827q1sb), pages 772–773 and 779). Mostly “we” is part of the verb, in several forms that do tell.
- An expert corrected the accent and meaning of the Mohawk word. So far, only the author and that expert have listened. No language user or expert has checked the words of the other languages, apart from the author for English.
