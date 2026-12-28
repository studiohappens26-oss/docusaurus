/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
// @vitest-environment jsdom
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {act, cleanup, fireEvent, render} from '@testing-library/react';
import SearchBar from '../theme/SearchBar';
import type {DocSearchModalProps} from '@docsearch/react';
import type {RouterType} from '@docusaurus/types';

const mocks = vi.hoisted(() => ({
  router: 'browser' as RouterType,
  push: vi.fn(),
  navigator: undefined as DocSearchModalProps['navigator'],
}));

vi.mock('@docusaurus/useDocusaurusContext', () => ({
  default: () => ({
    siteConfig: {
      // eslint-disable-next-line camelcase
      future: {experimental_router: mocks.router},
      themeConfig: {algolia: {indices: []}},
    },
    siteMetadata: {},
    i18n: {},
  }),
}));

vi.mock('@docusaurus/router', () => ({
  useHistory: () => ({push: mocks.push}),
}));

vi.mock('@docusaurus/plugin-content-docs/client', () => ({
  useDocsContextualSearchTags: () => [],
}));

vi.mock('@docusaurus/Head', () => ({default: () => null}));

vi.mock('@docsearch/react/modal', () => ({
  DocSearchModal: (props: DocSearchModalProps) => {
    mocks.navigator = props.navigator;
    return <div role="dialog" />;
  },
}));

async function openModalAndNavigate(itemUrl: string) {
  render(<SearchBar />);
  await act(async () => {
    fireEvent.keyDown(document.body, {key: '/'});
    // The modal is lazy-loaded
    await vi.dynamicImportSettled();
  });
  mocks.navigator!.navigate!({
    itemUrl,
    item: {} as never,
    state: {} as never,
  });
}

describe('SearchBar navigator (keyboard selection of a result)', () => {
  beforeEach(() => {
    mocks.push.mockReset();
    mocks.navigator = undefined;
  });
  afterEach(cleanup);

  it('pushes the url as is with the browser router', async () => {
    mocks.router = 'browser';
    await openModalAndNavigate('/blog/my-post');
    expect(mocks.push).toHaveBeenCalledWith('/blog/my-post');
  });

  it('pushes an absolute path with the hash router', async () => {
    mocks.router = 'hash';
    // withBaseUrl() returns "./blog/my-post" with the hash router
    await openModalAndNavigate('./blog/my-post#anchor');
    expect(mocks.push).toHaveBeenCalledWith('/blog/my-post#anchor');
  });

  it('keeps already absolute paths with the hash router', async () => {
    mocks.router = 'hash';
    await openModalAndNavigate('/docs/intro');
    expect(mocks.push).toHaveBeenCalledWith('/docs/intro');
  });
});
