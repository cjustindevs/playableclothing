# PLAYABLE Clothing

<p align="center"><img src="images/preview.jpg" alt="Home page of the store, with an outfit of a cap, racing jacket, denim pants and red shoes that can be changed piece by piece" width="820"></p>

## About

A front-end demo of an online streetwear store. The home page is an outfit builder: you change the cap, top, pants and shoes like a character in a game, then add the whole look to the cart. The store is built with plain HTML, CSS and JavaScript, without a framework.

The sign-in and checkout are for the demo only. There is no server, and no real account or payment.

## Features

- **Outfit builder:** switch each piece with the arrows or by swiping, shuffle the whole look, and see the total
- **Try it in my fit:** open any cap, top, pants or shoes and place it in the outfit
- **53 products** in six categories, with sizes
- **Search** that updates while you type, and sorting by price or name
- **Cart** with pictures, sizes, quantities and the total
- The outfit, the cart and the sign-in stay after the page is refreshed
- Layouts for phones, tablets and computers, and keyboard support

## Run it

There is nothing to install.

```bash
git clone https://github.com/cjustindevs/playableclothing.git
```

Open `index.html` in a browser. Sign in with the sample account, `admin` and `1234`, or continue as a guest.

## Files

| File | Contents |
|---|---|
| `index.html` | The page |
| `style.css` | Design |
| `products.js` | The list of products |
| `script.js` | Outfit builder, search, cart and sign-in |
| `images/shop` | Pictures used by the store |
| `images` | The original pictures |

## How it works

- The products are kept in one list in `products.js`, and the page is drawn from that list.
- The cart is saved in the local storage of the browser. Only the product id, size and quantity are saved, so the price always comes from the product list.
- The sign-in is checked in the browser, so it is not secure. A real store must do this on a server.

## Author

[Carl Justin Lumanglas](https://github.com/cjustindevs)

## Credits

Image credits are in `images/img-credit.txt`.
