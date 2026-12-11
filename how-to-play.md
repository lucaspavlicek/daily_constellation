# Quick Start Guide

Every day, one of the eighty-eight IAU constellations is chosen at random. Your job is to guess it in the fewest turns. Don't worry, with each incorrect guess you will be shown a star map to help narrow it down. Make your first guess by tapping a constellation on the map or searching for it in the menu, then press Guess, and a plot will appear.

![Plot shown after guess 'Aries'](images/guess_1_plot.webp)

This plot is a real view of the sky from somewhere on Earth, and will *always* contain both the guessed constellation *and* the mystery constellation. Notice that Aries is guessed, it is marked dark gray on the plot. The correct constellation is also somewhere on there, and marked light green. The constellations marked anything other than light green can be ruled out. The colors will be handy to keep track of things after multiple turns.

Left and right arrow buttons and a Show nadir button will have appeared in the menu. Use the Show nadir button to see the other half of the sky.

![Nadir plot after guessing Aries](images/nadir_plot.webp)

This plot shows what the sky on the other side of the Earth looks like. Together, the two plots show the complete celestial sphere.

So congrats, we have ruled out about half of the eighty-eight constellations. Keep guessing to narrow it down further.

![Example plot after turn 3](images/turn_3_plot.webp)

Here we are two turns later. We can see our past guesses at the bottom of the menu. The plot also has more colors now. The light green constellations have shown up in all three plots. Each darker color means a constellation has missed one more plot: teal for one, blue for two, and so on, down to dark purple for four or more. The legend in the menu shows the full scale. *Note that the mystery constellation will always show up in every plot, and will therefore always be light green.*

The left arrow button in the menu has become enabled, and the arrow buttons can be used to navigate between star maps from previous turns.

Next, notice that the list of constellations to guess is changing.

![Example of the list of constellations](images/search_list.webp)

The numbers in the brackets tell us how many of our star plots the constellation has shown up in. Once again, the mystery constellation will show up in every one, so in this case, the mystery constellation will be one of those that says [3/3]. That being said, it may be worth guessing constellations that have *not* shown up every time in the early turns to narrow down the possibilities faster.

Additionally, the constellations we have already guessed will be removed from the options, so we must guess a new constellation every turn.

Keep guessing, and looking over the plots, and soon, the number of remaining possibilities will be just a few.

# Choosing the Constellation

Each day at midnight UTC, a new mystery constellation is chosen. Every user everywhere will have the same mystery constellation for those twenty-four hours.

Only the 88 IAU constellations are chosen. Each constellation is equally likely; it is possible, though unlikely, that the same mystery constellation will be chosen two days in a row.

# About the Plots

The plots shown are designed to help the user narrow down the options, while incorporating the picked constellation. Each (zenith/sky) plot will *always* contain the mystery constellation *and* the user chosen one.

The plots are a real view of the sky from some place on Earth at the current time. The coordinates of such an observer are shown at the top of the menu.

The app has a chosen "centerpoint" for each constellation. Specifically, the center of the constellation's area on the celestial sphere is used. This centerpoint gives us a way to measure exact distances between constellations and an observer's zenith.

When generating a plot that contains both a selected and mystery constellation, the app chooses an observer who would see *both* constellations' centerpoints above the horizon. In other words, the constellation centerpoints will be within 90 degrees of the middle of a given zenith plot (the observer's zenith). There is no guarantee that the entirety of the two constellations will appear in the plot, but a good chunk should always be visible. It may be ambiguous to a player whether a constellation is actually within range in some cases, and that is why the color shades are there. Consider the color shades and the counter in the list of constellations to be the final say on what counts and what doesn't. The colors also help the player keep track of their remaining possibilities.

Now, there are many possible observers that can see both the selected and mystery constellation. The app chooses one such observer at random, and each feasible observer is "equally likely" (chosen isotropically), assuming I did my math right.

It is worth noting that the random seed used in this process is fixed for all players on a given day. That means if two people on the same day guess the same constellation, they will get the same plot. However, this will change the next date where the same mystery constellation comes up. So each daily puzzle will play like "new", even if the mystery constellation is repeated.

# Navigating through Previous Plots

The left and right arrow buttons let us scroll through previous plots. Each plot keeps the colors it had on that turn, so go to the latest plot to see the current colors.

The Show nadir button lets us see the opposite of the zenith plot. It is equivalent to the zenith plot of an observer on the opposite side of the world at the same time.

# Strategies

Well I still have a lot to figure out about strategy. I don't believe there is any sequence of guesses that is the optimal strategy for every single day. An ideal strategy must adapt its guesses based on the information coming in from the plots. In any case, no complex strategy is needed to just play the game. Guessing constellations we like for no particular reason will work just fine.

It may be the case that guessing distant constellations, even if these constellations have been ruled out by a plot, can help narrow down the possibilities faster as a *general* rule of thumb. For example, Ursa Minor at the North pole and Octans at the South pole. However, I have not seen any significant improvement with this strategy as opposed to guessing at random (out of the remaining possible answers).

# Source Code

This version of the app is written almost entirely by AI, based on a past version that was mostly my own work.

### [GitHub](https://github.com/lucaspavlicek/daily_constellation)
