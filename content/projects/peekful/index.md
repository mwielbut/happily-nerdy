---
title: 'Peekful'
description: 'A local search engine from 2013 that used a graph of concepts, not keywords, to find products and services in nearby businesses.'
date: 2024-01-03
draft: false
category: 'Company'
years: '2013–2014'
facts:
  Role: 'Founder and sole developer'
  Stack: 'Java, Spring, Neo4j, Solr, MongoDB, Knockout, Objective-C'
  Status: 'Shelved'
---

Peekful was a local search engine that worked on concepts, not words. You told it what you wanted to buy or do, and it found nearby businesses likely to have it, even when nothing in their listing said so.

<figure>
  <img src="logo.png" alt="Peekful, the London beta: local discovery, re-imagined" width="320" height="117">
</figure>

## The problem

In 2013, most local search ran on broad categories and reviews. If you needed an umbrella, you had to guess what kind of shop sells umbrellas and search for that instead. Nobody writes a review about buying an umbrella, so reviews didn't help either.

## Searching a graph

I modeled products, services, amenities, and business types as concepts in a Neo4j graph. Each concept could have a main parent, any number of other parents, and links to related concepts. Businesses were attached to the concepts that described them.

A search for neck ties found shops known to sell them. It could also find accessories shops, suit stores, and menswear shops, which is where a person would think to look.

{{< diagram src="graph.svg" caption="A simplified example. Yellow marks the concept being searched for." >}}

## Making it fast

Walking a graph for every search is slow, so I did that work ahead of time. Whenever a business changed, Peekful followed its concepts up to three steps out and scored everything it reached:

- **Distance:** closer concepts scored higher.
- **Specificity:** a link through a broad concept with many children counted for less.
- **Reinforcement:** several paths to the same concept raised its score.

Anything above a threshold went into Solr with its score attached. I wrote a custom query parser and ranking plugin so Solr would use those scores when ranking results. At search time, a question about the graph became a plain index lookup.

{{< gallery caption="Each yellow tag is a concept. You could combine several, such as wine and outdoor seating." >}}
![Searching for wine lists matching concepts, grouped by type](search.png)
![A wine tag in the search box while typing a second concept](tags.png)
![Matching places on a map of Sloane Square in London](map.png)
{{< /gallery >}}

## Showing its work

Each score also kept a record of which of the business's own concepts had led to it. That meant Peekful could tell you *why* it picked a place, in a plain sentence.

![A result for a London restaurant, explaining that it is a bar, serves wine, and has outdoor seating](why.png "The “Why?” section, built from the path through the graph.")

Today you'd probably use embeddings for this. The graph had one real advantage: it could always explain its answer.

## How it went

I launched a private beta covering central London in late 2013, with a website and an iPhone app in testing. The search worked really well. Scaling it was the hard part: every business needed detailed data, and I was a one-man shop.
