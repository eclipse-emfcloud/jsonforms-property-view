/********************************************************************************
 * Copyright (c) 2021-2022 EclipseSource and others.
 *
 * This program and the accompanying materials are made available under the
 * terms of the Eclipse Public License v. 2.0 which is available at
 * https://www.eclipse.org/legal/epl-2.0, or the MIT License which is
 * available at https://opensource.org/licenses/MIT.
 *
 * SPDX-License-Identifier: EPL-2.0 OR MIT
 ********************************************************************************/
import { JsonFormsPropertyDataService } from '@eclipse-emfcloud/jsonforms-property-view/lib/browser/property-data-service';
import { JsonSchema, UISchemaElement } from '@jsonforms/core';
import { LabelProvider, Navigatable } from '@theia/core/lib/browser';
import { FileService } from '@theia/filesystem/lib/browser/file-service';
import { inject, injectable } from '@theia/core/shared/inversify';

import janePerson from './resources/Jane.person.json' with { type: 'json' };
import johnPerson from './resources/John.person.json' with { type: 'json' };
import typeSchema from './resources/typeschema.json' with { type: 'json' };
import uiSchema from './resources/uischema.json' with { type: 'json' };

@injectable()
export class JsonFormsResourcePropertyDataService implements JsonFormsPropertyDataService {
    readonly id = 'jsonforms-resources';
    readonly label = 'JsonFormsResourcePropertyDataService';

    @inject(FileService) protected readonly fileService: FileService;
    @inject(LabelProvider) protected readonly labelProvider: LabelProvider;

    canHandleSelection(selection: Object | undefined): number {
        return this.isPersonFileSelection(selection) ? 100 : 0;
    }

    protected isNavigatableSelection(selection: Object | undefined): boolean {
        return !!selection && Navigatable.is(selection);
    }

    protected isPersonFileSelection(selection: Object | undefined): boolean {
        if (this.isNavigatableSelection(selection)) {
            const navigatableUri = (selection as Navigatable).getResourceUri();
            if (navigatableUri) {
                return navigatableUri.path.toString().endsWith('.person');
            }
        }
        return false;
    }

    async providePropertyData(selection: Object): Promise<Object | undefined> {
        if (this.isNavigatableSelection(selection)) {
            const navigatableUri = (selection as Navigatable).getResourceUri();
            if (navigatableUri && navigatableUri.path.name === 'John') {
                return Promise.resolve(johnPerson);
            } else if (navigatableUri && navigatableUri.path.name === 'Jane') {
                return Promise.resolve(janePerson);
            }
        }
        return undefined;
    }

    getSchema(_selection: Object, _properties?: Object): Promise<JsonSchema | undefined> {
        return Promise.resolve({
            definitions: typeSchema.definitions,
            ...typeSchema.definitions['person']
        });
    }

    getUiSchema(_selection: Object, _properties?: Object): Promise<UISchemaElement | undefined> {
        return Promise.resolve(uiSchema);
    }
}
