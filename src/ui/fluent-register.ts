import {
    provideFluentDesignSystem,
    fluentButton,
    fluentCard,
    fluentTextField,
    fluentTextArea,
    fluentSelect,
    fluentOption,
    fluentSwitch,
    fluentTabs,
    fluentTab,
    fluentTabPanel,
    fluentDialog,
    fluentProgressRing,
    fluentProgress,
    fluentNumberField,
    fluentDivider,
} from "@fluentui/web-components";

const ds = provideFluentDesignSystem();

ds.register(
    fluentButton(),
    fluentCard(),
    fluentTextField(),
    fluentTextArea(),
    fluentSelect(),
    fluentOption(),
    fluentSwitch(),
    fluentTabs(),
    fluentTab(),
    fluentTabPanel(),
    fluentDialog(),
    fluentProgressRing(),
    fluentProgress(),
    fluentNumberField(),
    fluentDivider(),
);
