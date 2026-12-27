/**
 * @vitest-environment jsdom
 */

import {describe, expect, it} from 'vitest';
import {render} from '@testing-library/react';
import {renderToStaticMarkup} from 'react-dom/server';
import '@testing-library/jest-dom/vitest';
import Media from '../components/Media';
import {icons} from '../components/constants';

const baseProps = {
  src: '/img/photo.png',
  width: 100,
  height: 50,
  alt: 'Photo',
  placeholder: {color: 'grey'},
  icons: {},
  theme: {},
  getIcon: () => icons.loaded,
  getMessage: () => null,
  loader: 'xhr',
  threshold: 2000,
  className: 'wrapper',
};

describe('Media', () => {
  it('forwards extra props to the loaded <img>', () => {
    const {container} = render(
      <Media
        {...baseProps}
        icon={icons.loaded}
        fetchPriority="high"
        decoding="async"
        data-testid="my-img"
      />,
    );
    const img = container.querySelector('img');
    expect(img).toHaveAttribute('fetchpriority', 'high');
    expect(img).toHaveAttribute('decoding', 'async');
    expect(img).toHaveAttribute('data-testid', 'my-img');
    expect(img).toHaveAttribute('src', '/img/photo.png');
    expect(img).toHaveAttribute('alt', 'Photo');
  });

  it('does not forward internal props to the <img>', () => {
    const {container} = render(
      <Media {...baseProps} icon={icons.loaded} fetchPriority="high" />,
    );
    const img = container.querySelector('img');
    for (const attr of ['class', 'loader', 'threshold', 'placeholder']) {
      expect(img).not.toHaveAttribute(attr);
    }
    // className still goes to the wrapper
    expect(container.firstElementChild).toHaveClass('wrapper');
  });

  it('forwards extra props to the noscript <img> during first render', () => {
    const html = renderToStaticMarkup(
      <Media
        {...baseProps}
        icon={icons.load}
        nsSrc="/img/photo-ns.png"
        nsSrcSet="/img/photo-ns.png 100w"
        fetchPriority="high"
      />,
    );
    expect(html).toContain('<noscript>');
    expect(html).toMatch(/<noscript><img[^>]*fetchpriority="high"/i);
    expect(html).toContain('src="/img/photo-ns.png"');
  });
});
