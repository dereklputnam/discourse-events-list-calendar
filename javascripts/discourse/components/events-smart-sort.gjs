import Component from "@glimmer/component";
import { action } from "@ember/object";
import didInsert from "@ember/render-modifiers/modifiers/did-insert";
import didUpdate from "@ember/render-modifiers/modifiers/did-update";
import { service } from "@ember/service";
import { findListPage, smartSortTopics } from "../lib/list-page";

// Renders nothing. On list pages with "Sort events by date" on, it reorders the
// loaded topics, again whenever more are loaded.
export default class EventsSmartSort extends Component {
  @service router;

  get page() {
    return findListPage(this.router.currentURL || "");
  }

  get active() {
    return !!this.page?.smart_sort;
  }

  get list() {
    return this.router.currentRoute?.attributes;
  }

  get count() {
    return this.list?.topics?.length;
  }

  @action
  sort() {
    const topics = this.list?.topics;
    if (!this.active || !topics?.length) {
      return;
    }

    const sorted = smartSortTopics([...topics]);
    if (sorted.some((topic, i) => topic !== topics[i])) {
      this.list.set("topics", sorted);
    }
  }

  <template>
    {{#if this.active}}
      <span
        class="events-smart-sort"
        {{didInsert this.sort}}
        {{didUpdate this.sort this.count}}
      ></span>
    {{/if}}
  </template>
}
