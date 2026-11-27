import type { StructureResolver } from 'sanity/structure';
import { singletonTypes } from './schemaTypes';

export const structure: StructureResolver = (S) =>
  S.list()
    .title('DJ PimPim CMS')
    .items([
      S.listItem()
        .title('Site & DJ Settings')
        .id('siteSettings')
        .child(
          S.document()
            .schemaType('siteSettings')
            .documentId('siteSettings')
            .title('Site & DJ Settings')
        ),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (listItem) => !singletonTypes.has(listItem.getId() ?? '')
      ),
    ]);
