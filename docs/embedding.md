# In a blog post

[“We” in many languages](../embed/index.html) is a small page for a frame in a blog post. It says the pronouns for “we” in every language of the [vocal tract page](text.md), and shows the tract while it does.

Paste this where the post allows HTML:

```html
<iframe src="https://dance.cormacleague.com/embed/" title="Hear “we” in many languages, from a model of the vocal tract" loading="lazy" style="display:block;width:100%;height:640px;border:0"></iframe>
```

The address must begin with `https`. A blog on `https` cannot show a page from `http`. In the repository's **Settings → Pages**, turn on **Enforce HTTPS**.

| Add to the address | To |
| --- | --- |
| `?lang=mi` | Open on a language, by its code on the vocal tract page |
| `?theme=dark` | Match the blog: `default`, `aqua`, `warm`, `sage`, `earth`, `dark`, `contrast`, or `contrast-dark`. The theme that a reader chose on this site is not used |

Join two with `&`, as in `?lang=mi&theme=dark`. The page fills its frame at any width from 320 pixels. Another height works too, from about 600 pixels, because only the list scrolls. Nothing plays until the reader taps.

## The words

They are in `embed/words.js`, one line for each language, with their IPA. So a reader does not have to load a dictionary. `tests/embed.cjs` fails when a language of the vocal tract page has no word here, or when its rules or dictionary give another IPA.

- Sixteen languages have more than one form here, and a bubble says how they differ, with a source. The notes for French and Yoruba have no source yet.
- We chose the forms. Japanese and Thai have more than we list. Estonian has a long form, *meie*, which our rules can read in two ways, so only *me* is here.
- For K’iche’, *öj* is the form of Chichicastenango ([Wood 2020](https://elizabethawood.github.io/files/Wood2020.pdf)). With a tense vowel, *oj* means “avocado.” Some other towns say *uj*.
- Mohawk *í:’i* stands for “I,” “me,” and “us” ([Six Nations Polytechnic](https://ecampusontario.pressbooks.pub/mohawklanguageresource/chapter/free-pronouns/)). Mostly “we” is part of the verb, in several forms.
- No language user or expert has checked the words or the sounds.
