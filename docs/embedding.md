# In a blog post

[“We” in many languages](../embed/index.html) is a small page for a frame in a blog post. It says the word for “we” in every language of the [vocal tract page](text.md), and shows the tract while it does.

Paste this where the post allows HTML:

```html
<iframe src="https://dance.cormacleague.com/embed/" title="Hear “we” in many languages, from a model of the vocal tract" loading="lazy" style="display:block;width:100%;height:680px;border:0"></iframe>
```

The address must begin with `https`. A blog on `https` cannot show a page from `http`. In the repository's **Settings → Pages**, turn on **Enforce HTTPS**.

| Add to the address | To |
| --- | --- |
| `?lang=mi` | Open on a language, by its code on the vocal tract page |
| `?theme=dark` | Match the blog: `default`, `aqua`, `warm`, `sage`, `earth`, `dark`, `contrast`, or `contrast-dark`. The theme that a reader chose on this site is not used |

Join two with `&`, as in `?lang=mi&theme=dark`. The page fills its frame at any width from 320 pixels. Another height works too, from about 640 pixels on phones, because only the list scrolls. Nothing plays until the reader taps.

## The words

They are in `embed/words.js`, one line for each language, with their IPA. So a reader does not have to load a dictionary. `tests/embed.cjs` fails when a language of the vocal tract page has no word here, or when its rules or dictionary give another IPA.

- Hawaiian and Māori have four words each, for two people or more, with or without the listener. Quechua and northern Chinese also tell whether the listener is included. Spanish and Tashlhiyt have a form for groups of women.
- Where a language has a strong and a weak form, we took the one that can stand alone, except Estonian *me*, whose long form *meie* has more than one reading here.
- The choice of words and the remarks are ours. Wikipedia's grammar pages confirm the forms for Hawaiian, Māori, Quechua, Chinese, Tashlhiyt, Thai, and Swahili. For K’iche’, *öj* is from Wood ([2020](https://elizabethawood.github.io/files/Wood2020.pdf)). No speaker has checked the words or the sounds.
