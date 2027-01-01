# PLAYABLE Clothing

<p align="center"><img src="images/preview.jpg" alt="Home page of the store with a yellow banner that says Change the Game" width="820"></p>

## About

A front-end demo of an online clothing store, with a sign-in page, product categories and a cart. It is built with plain HTML, CSS and JavaScript, without a framework.

The sign-in and checkout are for the demo only. There is no server, and no real account or payment.

## Features

- 53 products: caps, shirts, jackets, pants, shoes and accessories
- Search that updates while you type
- Sort by price or name
- A product window with a larger picture, a description and sizes
- A cart panel with pictures, quantities and the total
- The cart and the sign-in stay after the page is refreshed
- A layout for phones, tablets and computers
- Works with a keyboard

## Run it

There is nothing to install.

```bash
git clone https://github.com/cjustindevs/playableclothing.git
```

Open `index.html` in a browser and sign in with the sample account: `admin` and `1234`.

## Files

| File | Contents |
|---|---|
| `index.html` | The page |
| `style.css` | Design |
| `script.js` | Products, search, sorting, sizes, cart and sign-in |
| `images` | Product pictures |

## How it works

- The products are kept in one list in `script.js`, and the page is drawn from that list.
- The cart is saved in the local storage of the browser. Only the name, size and quantity are saved, so the price always comes from the product list.
- The sign-in is checked in the browser, so it is not secure. A real store must do this on a server.

## Author

[Carl Justin Lumanglas](https://github.com/cjustindevs)

## Credits

Image credits are in `images/img-credit.txt`.
