/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
// @vitest-environment jsdom
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {renderHook} from '@testing-library/react';
import {useDocSearchNavigator} from '../client/useDocSearchNavigator';
import type {RouterType} from '@docusaurus/types';

const push = vi.hoisted(() => vi.fn());
const site = vi.hoisted(() => ({router: 'browser' as RouterType}));

vi.mock('@docusaurus/router', () => ({useHistory: () => ({push})}));

vi.mock('@docusaurus/useDocusaurusContext', () => ({
  default: () => ({
    // eslint-disable-next-line camelcase
    siteConfig: {future: {experimental_router: site.router}},
  }),
}));

describe('useDocSearchNavigator', () => {
  beforeEach(() => {
    push.mockReset();
    site.router = 'browser';
  });

  it('navigates to internal urls with the router', () => {
    const {result} = renderHook(() => useDocSearchNavigator({}));
    result.current.navigate({itemUrl: '/docs/intro'});
    expect(push).toHaveBeenCalledWith('/docs/intro');
  });

  it('navigates to external urls with the browser', () => {
    const {result} = renderHook(() =>
      useDocSearchNavigator({externalUrlRegex: 'external'}),
    );
    // jsdom only implements hash navigations
    result.current.navigate({itemUrl: '#external'});
    expect(window.location.hash).toBe('#external');
  });

  it('uses the latest externalUrlRegex', () => {
    const {result, rerender} = renderHook(useDocSearchNavigator, {
      initialProps: {externalUrlRegex: 'external'},
    });
    rerender({externalUrlRegex: 'other'});
    result.current.navigate({itemUrl: '/external'});
    expect(push).toHaveBeenCalledWith('/external');
  });

  it('navigates to relative urls with the hash router', () => {
    // withBaseUrl() returns "./blog/my-post" with the hash router
    site.router = 'hash';
    const {result} = renderHook(() => useDocSearchNavigator({}));
    result.current.navigate({itemUrl: './blog/my-post#anchor'});
    expect(push).toHaveBeenCalledWith('/blog/my-post#anchor');
  });

  it('keeps absolute urls with the hash router', () => {
    site.router = 'hash';
    const {result} = renderHook(() => useDocSearchNavigator({}));
    result.current.navigate({itemUrl: '/docs/intro'});
    expect(push).toHaveBeenCalledWith('/docs/intro');
  });
});
