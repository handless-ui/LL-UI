import { define } from "./shared/index.js";

import Switch from "./Switch/index.js";
import Popup from "./Popup/index.js";
import Swiper from "./Swiper/index.js";
import Button from "./Button/index.js";
import Input from "./Input/index.js";
import Textarea from "./Textarea/index.js";
import Select from "./Select/index.js";
import Checkbox from "./Checkbox/index.js";
import Radio from "./Radio/index.js";
import RadioGroup from "./RadioGroup/index.js";
import Slider from "./Slider/index.js";
import Rate from "./Rate/index.js";
import Tabs from "./Tabs/index.js";
import Tab from "./Tab/index.js";
import Dialog from "./Dialog/index.js";
import Toast from "./Toast/index.js";
import Loading from "./Loading/index.js";
import Tag from "./Tag/index.js";
import Badge from "./Badge/index.js";
import Avatar from "./Avatar/index.js";
import Progress from "./Progress/index.js";
import Skeleton from "./Skeleton/index.js";
import Empty from "./Empty/index.js";
import Col from "./Col/index.js";
import Row from "./Row/index.js";
import Divider from "./Divider/index.js";
import Space from "./Space/index.js";
import Link from "./Link/index.js";
import Icon from "./Icon/index.js";
import Card from "./Card/index.js";
import Collapse from "./Collapse/index.js";
import CollapseItem from "./CollapseItem/index.js";
import Table from "./Table/index.js";
import Upload from "./Upload/index.js";
import ActionSheet from "./ActionSheet/index.js";
import NoticeBar from "./NoticeBar/index.js";
import PullRefresh from "./PullRefresh/index.js";
import Breadcrumb from "./Breadcrumb/index.js";
import Pagination from "./Pagination/index.js";
import Steps from "./Steps/index.js";
import Step from "./Step/index.js";
import IndexBar from "./IndexBar/index.js";
import ImagePreview from "./ImagePreview/index.js";
import Video from "./Video/index.js";

export {
    Switch,
    Popup,
    Swiper,
    Button,
    Input,
    Textarea,
    Select,
    Checkbox,
    Radio,
    RadioGroup,
    Slider,
    Rate,
    Tabs,
    Tab,
    Dialog,
    Toast,
    Loading,
    Tag,
    Badge,
    Avatar,
    Progress,
    Skeleton,
    Empty,
    Icon,
    Link,
    Space,
    Divider,
    Row,
    Col,
    Card,
    Collapse,
    CollapseItem,
    Table,
    Upload,
    ActionSheet,
    NoticeBar,
    PullRefresh,
    Breadcrumb,
    Pagination,
    Steps,
    Step,
    IndexBar,
    ImagePreview,
    Video
};

// 一行 import 就把所有元素注册好；重复引入不会报错
define('ui-switch', Switch);
define('ui-popup', Popup);
define('ui-swiper', Swiper);
define('ui-button', Button);
define('ui-input', Input);
define('ui-textarea', Textarea);
define('ui-select', Select);
define('ui-checkbox', Checkbox);
define('ui-radio', Radio);
define('ui-radio-group', RadioGroup);
define('ui-slider', Slider);
define('ui-rate', Rate);
define('ui-tabs', Tabs);
define('ui-tab', Tab);
define('ui-dialog', Dialog);
define('ui-toast', Toast);
define('ui-loading', Loading);
define('ui-tag', Tag);
define('ui-badge', Badge);
define('ui-avatar', Avatar);
define('ui-progress', Progress);
define('ui-skeleton', Skeleton);
define('ui-empty', Empty);
define('ui-icon', Icon);
define('ui-link', Link);
define('ui-space', Space);
define('ui-divider', Divider);
define('ui-row', Row);
define('ui-col', Col);
define('ui-card', Card);
define('ui-collapse', Collapse);
define('ui-collapse-item', CollapseItem);
define('ui-table', Table);
define('ui-upload', Upload);
define('ui-action-sheet', ActionSheet);
define('ui-notice-bar', NoticeBar);
define('ui-pull-refresh', PullRefresh);
define('ui-breadcrumb', Breadcrumb);
define('ui-pagination', Pagination);
define('ui-steps', Steps);
define('ui-step', Step);
define('ui-index-bar', IndexBar);
define('ui-image-preview', ImagePreview);
define('ui-video', Video);
