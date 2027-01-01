/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {useMemo} from 'react';
import {useHistory} from '@docusaurus/router';
import {isRegexpStringMatch} from '@docusaurus/theme-common';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import type {RouterType} from '@docusaurus/types';
import type {SearchBarProps} from './types';

type Navigator = {navigate: (params: {itemUrl: string}) => void};

// With the hash router, withBaseUrl() turns internal urls into relative
// urls ("./docs/intro"). <Link> removes the leading "." before navigating,
// but history.push() would resolve "./docs/intro" against the current route
// (for example "/blog/post" becomes "/blog/docs/intro"), so we do the same.
// See https://github.com/meta/docusaurus/issues/10399
function getHistoryPath(itemUrl: string, router: RouterType): string {
  return router === 'hash' && itemUrl.startsWith('./')
    ? itemUrl.slice(1)
    : itemUrl;
}

export function useDocSearchNavigator({
  externalUrlRegex,
}: Pick<SearchBarProps, 'externalUrlRegex'>): Navigator {
  const history = useHistory();
  const {
    siteConfig: {
      future: {experimental_router: router},
    },
  } = useDocusaurusContext();
  return useMemo(() => {
    return {
      navigate(params) {
        if (isRegexpStringMatch(externalUrlRegex, params.itemUrl)) {
          window.location.href = params.itemUrl;
        } else {
          history.push(getHistoryPath(params.itemUrl, router));
        }
      },
    };
  }, [externalUrlRegex, history, router]);
}
